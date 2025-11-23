import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { tap } from 'rxjs/operators';
import { TaskSharedActions } from '../../../root-store/meta/task-shared.actions';
import { Observable } from 'rxjs';

@Injectable()
export class TaskTemplateEffects {
  private _actions$ = inject(Actions);

  deleteTaskTemplateRelatedData: Observable<unknown> = createEffect(
    () =>
      this._actions$.pipe(
        ofType(TaskSharedActions.deleteTaskTemplate),
        tap(async ({ taskTemplate, allTaskIds }) => {
          // NOTE: Cleanup for task templates
          // Since templates don't track time, archive tasks, or have reminders,
          // we don't need to do much cleanup here
          // Future: handle any template-specific cleanup if needed
        }),
      ),
    { dispatch: false },
  );
}


