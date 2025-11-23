import { EntityState } from '@ngrx/entity';
import {
  WorkContextAdvancedCfgKey,
  WorkContextCommon,
} from '../work-context/work-context.model';

export interface TaskTemplateBasicCfg {
  title: string;
  isArchived?: boolean;
  isHiddenFromMenu?: boolean;
  taskIds: string[];
  noteIds: string[];
}

export interface TaskTemplateCopy extends TaskTemplateBasicCfg, WorkContextCommon {
  // Additional app-specific fields if needed in the future
}

export type TaskTemplate = Readonly<TaskTemplateCopy>;

export type TaskTemplateCfgFormKey = WorkContextAdvancedCfgKey | 'basic' | 'theme';

export type TaskTemplateState = EntityState<TaskTemplate>;


