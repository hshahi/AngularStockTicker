import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { ComponentBase } from '@core/base/component/component-base';
import { ContactForm, ContactFormData } from './presenters/contact-form/contact-form';

@Component({
  selector: 'app-contact',
  imports: [ContactForm],
  templateUrl: './contact-container.html',
  styleUrl: './contact-container.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactContainer extends ComponentBase {

  protected readonly submitted = signal(false);
  protected readonly submitting = signal(false);
  protected readonly lastSubmission = signal<ContactFormData | null>(null);

  protected onSubmit(data: ContactFormData): void {
    this.submitting.set(true);

    // Simulate API call
    setTimeout(() => {
      this.lastSubmission.set(data);
      this.submitted.set(true);
      this.submitting.set(false);
    }, 1500);
  }

  protected onReset(): void {
    this.submitted.set(false);
    this.lastSubmission.set(null);
  }
}
