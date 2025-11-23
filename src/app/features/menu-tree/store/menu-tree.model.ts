import { Project } from '../../project/project.model';
import { Tag } from '../../tag/tag.model';
import { TaskTemplate } from '../../task-template/task-template.model';

export enum MenuTreeKind {
  FOLDER = 'f',
  PROJECT = 'p',
  TAG = 't',
  TASK_TEMPLATE = 'tt',
}

export type MenuTreeNodeKind =
  | MenuTreeKind.FOLDER
  | MenuTreeKind.PROJECT
  | MenuTreeKind.TAG
  | MenuTreeKind.TASK_TEMPLATE;

export interface MenuTreeState {
  projectTree: MenuTreeTreeNode[];
  tagTree: MenuTreeTreeNode[];
  taskTemplateTree: MenuTreeTreeNode[];
}

interface MenuTreeBaseNode {
  id: string;
  k: MenuTreeNodeKind;
}

export interface MenuTreeProjectNode extends MenuTreeBaseNode {
  k: MenuTreeKind.PROJECT;
}

export interface MenuTreeTagNode extends MenuTreeBaseNode {
  k: MenuTreeKind.TAG;
}

export interface MenuTreeTaskTemplateNode extends MenuTreeBaseNode {
  k: MenuTreeKind.TASK_TEMPLATE;
}

export interface MenuTreeFolderNode extends MenuTreeBaseNode {
  k: MenuTreeKind.FOLDER;
  children: MenuTreeTreeNode[];
  name: string;
  isExpanded?: boolean;
}

export type MenuTreeTreeNode =
  | MenuTreeFolderNode
  | MenuTreeProjectNode
  | MenuTreeTagNode
  | MenuTreeTaskTemplateNode;

// -----------------------------------------------------------
// View model used by the navigation to render tree nodes with hydrated data
// -----------------------------------------------------------
export type MenuTreeViewNode =
  | MenuTreeViewFolderNode
  | MenuTreeViewProjectNode
  | MenuTreeViewTagNode
  | MenuTreeViewTaskTemplateNode;

export interface MenuTreeViewFolderNode {
  k: MenuTreeKind.FOLDER;
  id: string;
  name: string;
  isExpanded: boolean;
  children: MenuTreeViewNode[];
}

export interface MenuTreeViewProjectNode {
  k: MenuTreeKind.PROJECT;
  project: Project;
}

export interface MenuTreeViewTagNode {
  k: MenuTreeKind.TAG;
  tag: Tag;
}

export interface MenuTreeViewTaskTemplateNode {
  k: MenuTreeKind.TASK_TEMPLATE;
  taskTemplate: TaskTemplate;
}
