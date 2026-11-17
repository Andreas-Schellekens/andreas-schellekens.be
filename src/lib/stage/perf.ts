/** Frame-interval statistics for one drive, from requestAnimationFrame timestamps. */
export interface DriveStats {
	frames: number;
	/** Milliseconds from the first to the last frame. */
	duration: number;
	fps: number;
	p50: number;
	p95: number;
	max: number;
	/** Frames that took longer than 32 ms (section 9 budget). */
	over32: number;
	/** Index of the slowest frame within the drive (0 is the first frame after the click). */
	maxAt: number;
	/** Main-thread time spent in the stage's own frame callback, 95th percentile and max, in ms. */
	workP95: number;
	workMax: number;
}

const round = (value: number) => Math.round(value * 100) / 100;

function percentile(values: number[], q: number): number {
	const sorted = [...values].sort((a, b) => a - b);
	return sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))];
}

export class FrameRecorder {
	private intervals: number[] = [];
	private work: number[] = [];
	private last = 0;

	get recording(): boolean {
		return this.last !== 0;
	}

	start(now: number): void {
		this.intervals = [];
		this.work = [];
		this.last = now;
	}

	/** Records one frame: its rAF timestamp and how long the stage's callback took. */
	frame(now: number, workMs: number): void {
		if (!this.last) return;
		this.intervals.push(now - this.last);
		this.work.push(workMs);
		this.last = now;
	}

	finish(): DriveStats | null {
		const { intervals, work } = this;
		this.last = 0;
		if (intervals.length < 2) return null;
		const duration = intervals.reduce((sum, value) => sum + value, 0);
		const max = Math.max(...intervals);
		return {
			frames: intervals.length,
			duration: Math.round(duration),
			fps: round((intervals.length / duration) * 1000),
			p50: round(percentile(intervals, 0.5)),
			p95: round(percentile(intervals, 0.95)),
			max: round(max),
			over32: intervals.filter((value) => value > 32).length,
			maxAt: intervals.indexOf(max),
			workP95: round(percentile(work, 0.95)),
			workMax: round(Math.max(...work))
		};
	}
}
