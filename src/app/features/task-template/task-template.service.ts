import { inject, Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { TaskTemplate } from './task-template.model';
import { select, Store } from '@ngrx/store';
import { nanoid } from 'nanoid';
import { catchError, map, shareReplay, switchMap, take } from 'rxjs/operators';
import { WorkContextType } from '../work-context/work-context.model';
import { WorkContextService } from '../work-context/work-context.service';
import {
  addTaskTemplate,
  archiveTaskTemplate,
  unarchiveTaskTemplate,
  updateTaskTemplate,
  updateTaskTemplateOrder,
  upsertTaskTemplate,
} from './store/task-template.actions';
import { TaskSharedActions } from '../../root-store/meta/task-shared.actions';
import { DEFAULT_TASK_TEMPLATE } from './task-template.const';
import {
  selectArchivedTaskTemplates,
  selectTaskTemplateById,
  selectUnarchivedTaskTemplates,
  selectUnarchivedTaskTemplatesWithoutCurrent,
} from './store/task-template.selectors';
import { devError } from '../../util/dev-error';
import { selectTaskFeatureState } from '../tasks/store/task.selectors';
import { getTaskById } from '../tasks/store/task.reducer.util';
import { toSignal } from '@angular/core/rxjs-interop';
import { sortByTitle } from '../../util/sort-by-title';
import { TaskService } from '../tasks/task.service';
import { Task } from '../tasks/task.model';

@Injectable({
  providedIn: 'root',
})
export class TaskTemplateService {
  private readonly _workContextService = inject(WorkContextService);
  private readonly _store$ = inject<Store<any>>(Store);
  private readonly _taskService = inject(TaskService);

  list$: Observable<TaskTemplate[]> = this._store$.pipe(
    select(selectUnarchivedTaskTemplates),
  );
  list = toSignal(this.list$, { initialValue: [] });

  listSorted$: Observable<TaskTemplate[]> = this.list$.pipe(
    map((taskTemplates) => sortByTitle(taskTemplates)),
  );
  listSorted = toSignal(this.listSorted$, { initialValue: [] });

  // Filtered and sorted list for UI (excludes archived and hidden templates)
  listSortedForUI$: Observable<TaskTemplate[]> = this.listSorted$.pipe(
    map((taskTemplates) =>
      taskTemplates.filter((t) => !t.isArchived && !t.isHiddenFromMenu),
    ),
  );
  listSortedForUI = toSignal(this.listSortedForUI$, { initialValue: [] });

  archived$: Observable<TaskTemplate[]> = this._store$.pipe(
    select(selectArchivedTaskTemplates),
  );

  currentTaskTemplate$: Observable<TaskTemplate | null> =
    this._workContextService.activeWorkContextTypeAndId$.pipe(
      switchMap(({ activeId, activeType }) =>
        activeType === WorkContextType.TASK_TEMPLATE
          ? this.getByIdLive$(activeId)
          : of(null),
      ),
      shareReplay(1),
    );

  getTaskTemplatesWithoutId$(taskTemplateId: string | null): Observable<TaskTemplate[]> {
    return this._store$.pipe(
      select(selectUnarchivedTaskTemplatesWithoutCurrent, {
        currentId: taskTemplateId,
      }),
    );
  }

  getTaskTemplatesWithoutIdSorted$(
    taskTemplateId: string | null,
  ): Observable<TaskTemplate[]> {
    return this.getTaskTemplatesWithoutId$(taskTemplateId).pipe(
      map((taskTemplates) => sortByTitle(taskTemplates)),
    );
  }

  archive(taskTemplateId: string): void {
    this._store$.dispatch(archiveTaskTemplate({ id: taskTemplateId }));
  }

  unarchive(taskTemplateId: string): void {
    this._store$.dispatch(unarchiveTaskTemplate({ id: taskTemplateId }));
  }

  getByIdOnce$(id: string): Observable<TaskTemplate> {
    if (!id) {
      throw new Error('No id given');
    }
    return this._store$.pipe(select(selectTaskTemplateById, { id }), take(1));
  }

  getByIdOnceCatchError$(id: string): Observable<TaskTemplate | null> {
    if (!id) {
      throw new Error('No id given');
    }
    return this._store$.pipe(
      select(selectTaskTemplateById, { id }),
      take(1),
      catchError((err) => {
        devError(err);
        return of(null);
      }),
    );
  }

  getByIdLive$(id: string): Observable<TaskTemplate> {
    if (!id) {
      throw new Error('No id given');
    }
    return this._store$.pipe(select(selectTaskTemplateById, { id }));
  }

  add(taskTemplate: Partial<TaskTemplate>): string {
    const id = nanoid();
    this._store$.dispatch(
      addTaskTemplate({
        taskTemplate: {
          ...DEFAULT_TASK_TEMPLATE,
          ...taskTemplate,
          id,
        },
      }),
    );
    return id;
  }

  upsert(taskTemplate: Partial<TaskTemplate>): void {
    this._store$.dispatch(
      upsertTaskTemplate({
        taskTemplate: {
          ...taskTemplate,
          id: taskTemplate.id || nanoid(),
        } as TaskTemplate,
      }),
    );
  }

  async remove(taskTemplate: TaskTemplate): Promise<void> {
    const taskState = await this._store$
      .select(selectTaskFeatureState)
      .pipe(take(1))
      .toPromise();
    const subTaskIdsForTemplate: string[] = [];
    const allParentTaskIds = [...taskTemplate.taskIds];
    allParentTaskIds.forEach((id) => {
      const task = getTaskById(id, taskState);
      if (task.subTaskIds.length > 0) {
        subTaskIdsForTemplate.push(...task.subTaskIds);
      }
    });
    const allTaskIds = [...allParentTaskIds, ...subTaskIdsForTemplate];
    this._store$.dispatch(
      TaskSharedActions.deleteTaskTemplate({ taskTemplate, allTaskIds }),
    );
  }

  update(taskTemplateId: string, changedFields: Partial<TaskTemplate>): void {
    this._store$.dispatch(
      updateTaskTemplate({
        taskTemplate: {
          id: taskTemplateId,
          changes: changedFields,
        },
      }),
    );
  }

  updateOrder(ids: string[]): void {
    this._store$.dispatch(updateTaskTemplateOrder({ ids }));
  }

  /**
   * Create a real task from a template task
   * This is the key method that instantiates template tasks as real tasks
   */
  async createTaskFromTemplate(
    templateTask: Task,
    options?: {
      isAddToBacklog?: boolean;
      scheduleForToday?: boolean;
      scheduledTime?: number;
      targetProjectId?: string;
      targetTagIds?: string[];
    },
  ): Promise<string> {
    const {
      isAddToBacklog = false,
      scheduleForToday = false,
      scheduledTime,
      targetProjectId,
      targetTagIds,
    } = options || {};

    // Create a new task by copying the template task data
    const taskData: Partial<Task> = {
      title: templateTask.title,
      notes: templateTask.notes,
      timeEstimate: templateTask.timeEstimate,
      tagIds: targetTagIds || [],
      ...(targetProjectId ? { projectId: targetProjectId } : {}),
      // Don't copy: id, created, modified, isDone, doneOn, timeSpent, timeSpentOnDay, parentId, subTaskIds
      // These will be set by the task service
    };

    // Create the task
    let taskId: string;
    if (scheduledTime) {
      // Schedule with specific time
      taskId = await this._taskService.addAndSchedule(
        templateTask.title,
        taskData,
        scheduledTime,
      );
    } else {
      // Regular task add
      taskId = this._taskService.add(templateTask.title, isAddToBacklog, taskData);
    }

    return taskId;
  }
}

