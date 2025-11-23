import { TaskTemplate } from './task-template.model';
import {
  WORK_CONTEXT_DEFAULT_COMMON,
  WORK_CONTEXT_DEFAULT_THEME,
} from '../work-context/work-context.const';

export const DEFAULT_TASK_TEMPLATE_COLOR = '#f4a442';
export const DEFAULT_TASK_TEMPLATE_ICON = 'content_copy';

export const DEFAULT_TASK_TEMPLATE: TaskTemplate = {
  isHiddenFromMenu: false,
  isArchived: false,
  noteIds: [],
  ...WORK_CONTEXT_DEFAULT_COMMON,
  theme: {
    ...WORK_CONTEXT_DEFAULT_THEME,
    primary: DEFAULT_TASK_TEMPLATE_COLOR,
  },
  icon: DEFAULT_TASK_TEMPLATE_ICON,
};


