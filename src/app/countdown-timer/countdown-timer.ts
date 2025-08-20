import { Component, signal, computed, effect, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-countdown-timer',
  imports: [CommonModule],
  templateUrl: './countdown-timer.html',
  styleUrl: './countdown-timer.css',
})
export class CountdownTimer implements OnDestroy {
  // Writable signals for managing timer state
  private timeRemaining = signal(60); // seconds
  private isRunning = signal(false);
  private initialTime = signal(60);

  // Expose read-only versions for the template
  readonly timeLeft = this.timeRemaining.asReadonly();
  readonly running = this.isRunning.asReadonly();

  private intervalId: number | null = null;

  constructor() {
    console.log('Timer initialized with:', this.timeLeft());
    // Effect for logging state changes (useful for debugging)
    effect(() => {
      console.log(`Timer state: ${this.formattedTime()}, Running: ${this.running()}`);
    });

    // Effect for completion handling
    effect(() => {
      if (this.isCompleted()) {
        // Trigger completion event or notification
        this.onTimerComplete();
      }
    });
  }
  // Handle timer completion
  private onTimerComplete(): void {
    // In a real app, emit an event, show toast notification, play sound, etc.
    // This makes the code testable and follows Angular best practices
    console.log('Timer has completed - handle completion here');
  }

  // Timer control methods
  start(): void {
    if (this.isRunning()) return;

    this.isRunning.set(true);

    this.intervalId = window.setInterval(() => {
      this.timeRemaining.update((time) => {
        if (time <= 1) {
          this.stop();
          return 0;
        }
        return time - 1;
      });
    }, 1000);
  }

  stop(): void {
    this.isRunning.set(false);
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  reset(): void {
    this.stop();
    this.timeRemaining.set(this.initialTime());
  }

  setTime(seconds: number): void {
    this.stop();
    this.initialTime.set(seconds);
    this.timeRemaining.set(seconds);
  }

  // Computed signals for derived state
  readonly formattedTime = computed(() => {
    const time = this.timeLeft();
    const minutes = Math.floor(time / 60);
    const seconds = time % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  });

  readonly progressPercentage = computed(() => {
    const initial = this.initialTime();
    const remaining = this.timeLeft();
    if (initial === 0) return 0;
    return ((initial - remaining) / initial) * 100;
  });

  readonly isCompleted = computed(() => this.timeLeft() === 0);

  readonly buttonText = computed(() => (this.running() ? 'Pause' : 'Start'));

  ngOnDestroy(): void {
    // Clean up interval when component is destroyed
    this.stop();
  }
}
