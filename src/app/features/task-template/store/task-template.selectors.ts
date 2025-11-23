import { TaskTemplate, TaskTemplateState } from '../task-template.model';
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { exists } from '../../../util/exists';
import {
  TASK_TEMPLATE_FEATURE_NAME,
  taskTemplateAdapter,
} from './task-template.reducer';

export const selectTaskTemplateFeatureState =
  createFeatureSelector<TaskTemplateState>(TASK_TEMPLATE_FEATURE_NAME);
const { selectAll } = taskTemplateAdapter.getSelectors();
export const selectAllTaskTemplates = createSelector(
  selectTaskTemplateFeatureState,
  selectAll,
);
export const selectUnarchivedTaskTemplates = createSelector(
  selectAllTaskTemplates,
  (taskTemplates) => taskTemplates.filter((t) => !t.isArchived),
);
export const selectUnarchivedVisibleTaskTemplates = createSelector(
  selectAllTaskTemplates,
  (taskTemplates) => taskTemplates.filter((t) => !t.isArchived && !t.isHiddenFromMenu),
);
export const selectUnarchivedHiddenTaskTemplateIds = createSelector(
  selectAllTaskTemplates,
  (taskTemplates) =>
    taskTemplates.filter((t) => !t.isArchived && t.isHiddenFromMenu).map((t) => t.id),
);

export const selectArchivedTaskTemplates = createSelector(
  selectAllTaskTemplates,
  (taskTemplates) => taskTemplates.filter((t) => t.isArchived),
);

export const selectAllTaskTemplateColors = createSelector(
  selectAllTaskTemplates,
  (taskTemplates) =>
    taskTemplates.reduce((prev, cur) => ({ ...prev, [cur.id]: cur.theme?.primary }), {}),
);

export const selectAllTaskTemplateColorsAndTitles = createSelector(
  selectAllTaskTemplates,
  (taskTemplates) =>
    taskTemplates.reduce(
      (prev, cur) => ({
        ...prev,
        [cur.id]: { color: cur.theme?.primary, title: cur.title },
      }),
      {},
    ),
);

// DYNAMIC SELECTORS
// -----------------
export const selectTaskTemplateById = createSelector(
  selectTaskTemplateFeatureState,
  (state: TaskTemplateState, props: { id: string }): TaskTemplate => {
    const t = state.entities[props.id];
    if (!props.id) {
      throw new Error(`No task template id given – ${props.id}`);
    }
    if (!t) {
      throw new Error(`Task template ${props.id} not found`);
    }
    return t;
  },
);

export const selectUnarchivedTaskTemplatesWithoutCurrent = createSelector(
  selectTaskTemplateFeatureState,
  (s: TaskTemplateState, props: { currentId: string | null }) => {
    const ids = s.ids as string[];
    return ids
      .filter((id) => id !== props.currentId)
      .map((id) => exists(s.entities[id]) as TaskTemplate)
      .filter((t) => !t.isArchived && !t.isHiddenFromMenu && t.id);
  },
);


