import { createEntityAdapter, EntityAdapter } from '@ngrx/entity';
import { TaskTemplate, TaskTemplateState } from '../task-template.model';
import { createReducer, on } from '@ngrx/store';
import { WorkContextType } from '../../work-context/work-context.model';
import {
  moveTaskDownInTodayList,
  moveTaskInTodayList,
  moveTaskToBottomInTodayList,
  moveTaskToTopInTodayList,
  moveTaskUpInTodayList,
} from '../../work-context/store/work-context-meta.actions';
import { moveTaskForWorkContextLikeState } from '../../work-context/store/work-context-meta.helper';

import { loadAllData } from '../../../root-store/meta/load-all-data.action';
import {
  addTaskTemplate,
  addTaskTemplates,
  archiveTaskTemplate,
  loadTaskTemplates,
  toggleHideFromMenu,
  unarchiveTaskTemplate,
  updateTaskTemplate,
  updateTaskTemplateAdvancedCfg,
  updateTaskTemplateOrder,
  upsertTaskTemplate,
} from './task-template.actions';

export const TASK_TEMPLATE_FEATURE_NAME = 'taskTemplates';
const WORK_CONTEXT_TYPE: WorkContextType = WorkContextType.TASK_TEMPLATE;

export const taskTemplateAdapter: EntityAdapter<TaskTemplate> =
  createEntityAdapter<TaskTemplate>();

export const initialTaskTemplateState: TaskTemplateState =
  taskTemplateAdapter.getInitialState({
    ids: [],
    entities: {},
  });

export const taskTemplateReducer = createReducer<TaskTemplateState>(
  initialTaskTemplateState,

  // META ACTIONS
  // ------------
  on(loadAllData, (oldState, { appDataComplete }) =>
    (appDataComplete as any).taskTemplate
      ? (appDataComplete as any).taskTemplate
      : oldState,
  ),

  on(
    moveTaskInTodayList,
    (state, { taskId, newOrderedIds, target, workContextType, workContextId }) => {
      if (workContextType !== WORK_CONTEXT_TYPE) {
        return state;
      }

      const taskIdsBefore = (state.entities[workContextId] as TaskTemplate).taskIds;
      const taskIds = moveTaskForWorkContextLikeState(
        taskId,
        newOrderedIds,
        target,
        taskIdsBefore,
      );
      return taskTemplateAdapter.updateOne(
        {
          id: workContextId,
          changes: {
            taskIds,
          },
        },
        state,
      );
    },
  ),

  // TaskTemplate Actions
  // ------------
  on(addTaskTemplate, (state, { taskTemplate }) =>
    taskTemplateAdapter.addOne(taskTemplate, state),
  ),
  on(upsertTaskTemplate, (state, { taskTemplate }) =>
    taskTemplateAdapter.upsertOne(taskTemplate, state),
  ),
  on(addTaskTemplates, (state, { taskTemplates }) =>
    taskTemplateAdapter.addMany(taskTemplates, state),
  ),

  on(updateTaskTemplate, (state, { taskTemplate }) =>
    taskTemplateAdapter.updateOne(taskTemplate, state),
  ),

  on(loadTaskTemplates, (state, { taskTemplates }) =>
    taskTemplateAdapter.setAll(taskTemplates, state),
  ),

  on(toggleHideFromMenu, (state, { id }) => {
    const taskTemplate = state.entities[id];
    if (!taskTemplate) {
      return state;
    }
    return taskTemplateAdapter.updateOne(
      {
        id,
        changes: {
          isHiddenFromMenu: !taskTemplate.isHiddenFromMenu,
        },
      },
      state,
    );
  }),

  on(archiveTaskTemplate, (state, { id }) =>
    taskTemplateAdapter.updateOne(
      {
        id,
        changes: {
          isArchived: true,
        },
      },
      state,
    ),
  ),

  on(unarchiveTaskTemplate, (state, { id }) =>
    taskTemplateAdapter.updateOne(
      {
        id,
        changes: {
          isArchived: false,
        },
      },
      state,
    ),
  ),

  on(updateTaskTemplateAdvancedCfg, (state, { taskTemplateId, sectionKey, data }) => {
    const taskTemplate = state.entities[taskTemplateId];
    if (!taskTemplate) {
      return state;
    }
    return taskTemplateAdapter.updateOne(
      {
        id: taskTemplateId,
        changes: {
          advancedCfg: {
            ...taskTemplate.advancedCfg,
            [sectionKey]: data,
          },
        },
      },
      state,
    );
  }),

  on(updateTaskTemplateOrder, (state, { ids }) => ({
    ...state,
    ids,
  })),

  // TASK STUFF
  // ----------
  on(moveTaskUpInTodayList, (state, { taskId, workContextType, workContextId }) => {
    if (workContextType !== WORK_CONTEXT_TYPE) {
      return state;
    }
    const taskTemplate = state.entities[workContextId];
    if (!taskTemplate) {
      throw new Error('No task template');
    }
    const taskIds = taskTemplate.taskIds;
    const oldIndex = taskIds.indexOf(taskId);
    const newTaskIds = [...taskIds];
    newTaskIds.splice(oldIndex, 1);
    newTaskIds.splice(oldIndex - 1, 0, taskId);
    return taskTemplateAdapter.updateOne(
      {
        id: workContextId,
        changes: { taskIds: newTaskIds },
      },
      state,
    );
  }),

  on(moveTaskDownInTodayList, (state, { taskId, workContextType, workContextId }) => {
    if (workContextType !== WORK_CONTEXT_TYPE) {
      return state;
    }
    const taskTemplate = state.entities[workContextId];
    if (!taskTemplate) {
      throw new Error('No task template');
    }
    const taskIds = taskTemplate.taskIds;
    const oldIndex = taskIds.indexOf(taskId);
    const newTaskIds = [...taskIds];
    newTaskIds.splice(oldIndex, 1);
    newTaskIds.splice(oldIndex + 1, 0, taskId);
    return taskTemplateAdapter.updateOne(
      {
        id: workContextId,
        changes: { taskIds: newTaskIds },
      },
      state,
    );
  }),

  on(moveTaskToTopInTodayList, (state, { taskId, workContextType, workContextId }) => {
    if (workContextType !== WORK_CONTEXT_TYPE) {
      return state;
    }
    const taskTemplate = state.entities[workContextId];
    if (!taskTemplate) {
      throw new Error('No task template');
    }
    const taskIds = taskTemplate.taskIds;
    const oldIndex = taskIds.indexOf(taskId);
    const newTaskIds = [...taskIds];
    newTaskIds.splice(oldIndex, 1);
    newTaskIds.unshift(taskId);
    return taskTemplateAdapter.updateOne(
      {
        id: workContextId,
        changes: { taskIds: newTaskIds },
      },
      state,
    );
  }),

  on(moveTaskToBottomInTodayList, (state, { taskId, workContextType, workContextId }) => {
    if (workContextType !== WORK_CONTEXT_TYPE) {
      return state;
    }
    const taskTemplate = state.entities[workContextId];
    if (!taskTemplate) {
      throw new Error('No task template');
    }
    const taskIds = taskTemplate.taskIds;
    const oldIndex = taskIds.indexOf(taskId);
    const newTaskIds = [...taskIds];
    newTaskIds.splice(oldIndex, 1);
    newTaskIds.push(taskId);
    return taskTemplateAdapter.updateOne(
      {
        id: workContextId,
        changes: { taskIds: newTaskIds },
      },
      state,
    );
  }),

  // NOTE: Task templates don't support notes, so we skip note-related handlers
);

