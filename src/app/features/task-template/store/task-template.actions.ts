import { createAction, props } from '@ngrx/store';
import { Update } from '@ngrx/entity';
import { TaskTemplate } from '../task-template.model';
import { WorkContextAdvancedCfgKey } from '../../work-context/work-context.model';

export const loadTaskTemplates = createAction(
  '[TaskTemplate] Load Task Templates',
  props<{ taskTemplates: TaskTemplate[] }>(),
);

export const addTaskTemplate = createAction(
  '[TaskTemplate] Add Task Template',
  props<{ taskTemplate: TaskTemplate }>(),
);

export const upsertTaskTemplate = createAction(
  '[TaskTemplate] Upsert Task Template',
  props<{ taskTemplate: TaskTemplate }>(),
);

export const addTaskTemplates = createAction(
  '[TaskTemplate] Add Task Templates',
  props<{ taskTemplates: TaskTemplate[] }>(),
);

export const updateTaskTemplate = createAction(
  '[TaskTemplate] Update Task Template',
  props<{ taskTemplate: Update<TaskTemplate> }>(),
);

export const updateTaskTemplateAdvancedCfg = createAction(
  '[TaskTemplate] Update Task Template Advanced Cfg',
  props<{
    taskTemplateId: string;
    sectionKey: WorkContextAdvancedCfgKey;
    data: any;
  }>(),
);

export const updateTaskTemplateOrder = createAction(
  '[TaskTemplate] Update Task Template Order',
  props<{ ids: string[] }>(),
);

export const archiveTaskTemplate = createAction(
  '[TaskTemplate] Archive Task Template',
  props<{ id: string }>(),
);

export const unarchiveTaskTemplate = createAction(
  '[TaskTemplate] Unarchive Task Template',
  props<{ id: string }>(),
);

export const toggleHideFromMenu = createAction(
  '[TaskTemplate] Toggle hide from menu',
  props<{ id: string }>(),
);

