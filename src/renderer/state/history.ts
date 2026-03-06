export class History<T> {
  private past: T[] = [];
  private future: T[] = [];
  private present: T;

  constructor(initial: T) {
    this.present = initial;
  }

  get value() {
    return this.present;
  }

  push(next: T) {
    this.past.push(this.present);
    this.present = next;
    this.future = [];
  }

  replace(next: T) {
    this.present = next;
  }

  canUndo() {
    return this.past.length > 0;
  }
  canRedo() {
    return this.future.length > 0;
  }

  undo() {
    if (!this.canUndo()) return this.present;
    const prev = this.past.pop()!;
    this.future.unshift(this.present);
    this.present = prev;
    return this.present;
  }

  redo() {
    if (!this.canRedo()) return this.present;
    const next = this.future.shift()!;
    this.past.push(this.present);
    this.present = next;
    return this.present;
  }
}
