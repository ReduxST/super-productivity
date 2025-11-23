import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { WorkContextService } from '../../features/work-context/work-context.service';
import { toSignal } from '@angular/core/rxjs-interop';
import { WorkViewComponent } from '../../features/work-view/work-view.component';

@Component({
  selector: 'task-template-page',
  templateUrl: './task-template-page.component.html',
  styleUrls: ['./task-template-page.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [WorkViewComponent],
})
export class TaskTemplatePageComponent {
  workContextService = inject(WorkContextService);

  // Templates don't have backlog
  isShowBacklog = signal(false);
  backlogTasks = signal([]);

  doneTasks = toSignal(this.workContextService.doneTasks$, { initialValue: [] });
  undoneTasks = toSignal(this.workContextService.undoneTasks$, { initialValue: [] });
}
