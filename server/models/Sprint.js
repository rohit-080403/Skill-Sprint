import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
  title: { type: String, required: [true, 'Task title is required'], trim: true, maxlength: 120 },
  done: { type: Boolean, default: false },
});

const sprintSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: 80,
    },
    category: { type: String, enum: ['ML', 'Web', 'DSA', 'Cloud', 'Other'], default: 'Other' },
    deadline: { type: Date, required: [true, 'Deadline is required'] },
    tasks: [taskSchema],
  },
  { timestamps: true, toJSON: { virtuals: true } }
);

sprintSchema.virtual('progress').get(function () {
  if (!this.tasks.length) return 0;
  return Math.round((this.tasks.filter((t) => t.done).length / this.tasks.length) * 100);
});

sprintSchema.virtual('status').get(function () {
  if (this.tasks.length && this.progress === 100) return 'completed';
  return this.deadline < new Date() ? 'overdue' : 'active';
});

export default mongoose.model('Sprint', sprintSchema);