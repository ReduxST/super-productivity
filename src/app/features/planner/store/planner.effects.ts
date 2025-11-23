import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { PlannerActions } from './planner.actions';
import { concatMap, filter, map, tap } from 'rxjs/operators';
import { SnackService } from '../../../core/snack/snack.service';
import { T } from 'src/app/t.const';
import { PlannerService } from '../planner.service';
import { DatePipe } from '@angular/common';
import { TranslateService } from '@ngx-translate/core';
import { getDbDateStr } from '../../../util/get-db-date-str';
import { TaskService } from '../../tasks/task.service';
import { GlobalConfigService } from '../../config/global-config.service';
import { INBOX_PROJECT } from '../../project/project.const';
import { Task } from '../../tasks/task.model';
import { TaskSharedActions } from '../../../root-store/meta/task-shared.actions';
import { Store } from '@ngrx/store';
import { selectTaskEntities } from '../../tasks/store/task.selectors';
import { withLatestFrom } from 'rxjs/operators';
import { EMPTY, of } from 'rxjs';

@Injectable()
export class PlannerEffects {
  private _actions$ = inject(Actions);
  private _snackService = inject(SnackService);
  private _plannerService = inject(PlannerService);
  private _datePipe = inject(DatePipe);
  private _translateService = inject(TranslateService);
  private _taskService = inject(TaskService);
  private _globalConfigService = inject(GlobalConfigService);
  private _store = inject(Store);

  // Intercept planning of template tasks and create real task instances
  instantiateTemplateForPlanning$ = createEffect(() => {
    return this._actions$.pipe(
      ofType(PlannerActions.planTaskForDay),
      filter((action) => action.task.isTemplate === true),
      concatMap((action) => {
        // Create a new task from the template
        const { id, ...taskProps } = action.task;
        const taskCopy: Partial<Task> = {
          ...taskProps,
          isTemplate: false, // Make it a real task, not a template
          projectId:
            this._globalConfigService.cfg()?.misc.defaultProjectId || INBOX_PROJECT.id,
          tagIds: action.task.tagIds || [],
          created: Date.now(),
          dueDay: action.day,
        };

        // Add the new task instance
        const newTaskId = this._taskService.add(
          action.task.title,
          false,
          taskCopy,
          false,
        );

        // Get the newly created task and dispatch planTaskForDay with it
        return this._taskService.getByIdOnce$(newTaskId).pipe(
          map((newTask) =>
            PlannerActions.planTaskForDay({
              task: newTask,
              day: action.day,
              isAddToTop: action.isAddToTop,
              isShowSnack: action.isShowSnack,
            }),
          ),
        );
      }),
    );
  });

  instantiateTemplateForAddToToday$ = createEffect(() => {
    return this._actions$.pipe(
      ofType(TaskSharedActions.planTasksForToday),
      withLatestFrom(this._store.select(selectTaskEntities)),
      concatMap(([{ taskIds }, entities]) => {
        const templateIds = taskIds.filter((id) => entities[id]?.isTemplate);
        if (templateIds.length === 0) {
          return EMPTY;
        }

        const newIds: string[] = [];
        templateIds.forEach((id) => {
          const template = entities[id];
          if (template) {
            const { id: _, ...props } = template;
            const taskCopy: Partial<Task> = {
              ...props,
              isTemplate: false,
              projectId:
                this._globalConfigService.cfg()?.misc.defaultProjectId ||
                INBOX_PROJECT.id,
              created: Date.now(),
              // We don't set dueDay here because planTasksForToday will do it
              // and we want to keep the logic centralized there
            };
            const newId = this._taskService.add(template.title, false, taskCopy, false);
            newIds.push(newId);
          }
        });

        return of(TaskSharedActions.planTasksForToday({ taskIds: newIds }));
      }),
    );
  });

  instantiateTemplateForMoveBeforeTask$ = createEffect(() => {
    return this._actions$.pipe(
      ofType(PlannerActions.moveBeforeTask),
      filter(({ fromTask }) => fromTask.isTemplate === true),
      concatMap(({ fromTask, toTaskId }) => {
        const { id: _, ...props } = fromTask;
        const taskCopy: Partial<Task> = {
          ...props,
          isTemplate: false,
          projectId:
            this._globalConfigService.cfg()?.misc.defaultProjectId || INBOX_PROJECT.id,
          created: Date.now(),
        };
        const newTaskId = this._taskService.add(fromTask.title, false, taskCopy, false);

        return this._taskService.getByIdOnce$(newTaskId).pipe(
          map((newTask) =>
            PlannerActions.moveBeforeTask({
              fromTask: newTask,
              toTaskId,
            }),
          ),
        );
      }),
    );
  });

  instantiateTemplateForScheduleTask$ = createEffect(() => {
    return this._actions$.pipe(
      ofType(
        TaskSharedActions.scheduleTaskWithTime,
        TaskSharedActions.reScheduleTaskWithTime,
      ),
      withLatestFrom(this._store.select(selectTaskEntities)),
      filter(([action, entities]) => !!entities[action.task.id]?.isTemplate),
      concatMap(([action, entities]) => {
        const template = entities[action.task.id];
        if (!template) {
          return EMPTY;
        }

        const { id: _, ...props } = template;
        const taskCopy: Partial<Task> = {
          ...props,
          isTemplate: false,
          projectId:
            this._globalConfigService.cfg()?.misc.defaultProjectId || INBOX_PROJECT.id,
          created: Date.now(),
          // We set dueWithTime here so it's in the task data
          dueWithTime: action.dueWithTime,
        };
        const newTaskId = this._taskService.add(
          template.title,
          action.isMoveToBacklog,
          taskCopy,
          false,
        );

        return this._taskService.getByIdOnce$(newTaskId).pipe(
          map((newTask) =>
            TaskSharedActions.scheduleTaskWithTime({
              task: newTask,
              dueWithTime: action.dueWithTime,
              remindAt: action.remindAt,
              isMoveToBacklog: action.isMoveToBacklog,
              isSkipAutoRemoveFromToday: action.isSkipAutoRemoveFromToday,
            }),
          ),
        );
      }),
    );
  });

  planForDaySnack$ = createEffect(
    () => {
      return this._actions$.pipe(
        ofType(PlannerActions.planTaskForDay),
        filter((action) => !!action.isShowSnack),
        filter((action) => action.task.isTemplate !== true), // Skip templates (handled above)
        tap(async (action) => {
          const isForToday = action.day === getDbDateStr();
          const formattedDate = isForToday
            ? this._translateService.instant(T.G.TODAY_TAG_TITLE)
            : (this._datePipe.transform(action.day, 'shortDate') as string);

          this._snackService.open({
            type: 'SUCCESS',
            msg: T.F.PLANNER.S.TASK_PLANNED_FOR,
            ico: 'today',
            translateParams: {
              date: formattedDate,
              extra: await this._plannerService.getSnackExtraStr(action.day),
            },
          });
        }),
      );
    },
    { dispatch: false },
  );
}
