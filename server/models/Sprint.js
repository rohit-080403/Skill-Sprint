import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Task title is required'],
    trim: true,
    minlength: [1, 'Task title cannot be empty'],
    maxlength: 120,
  },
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
    deadline: {
      type: Date,
      required: [true, 'Deadline is required'],
      validate: {
        validator: (value) => value instanceof Date && !Number.isNaN(value.getTime()),
        message: 'Deadline must be a valid date',
      },
    },
    tasks: {
      type: [taskSchema],
      default: [],
      validate: {
        validator: (value) => Array.isArray(value),
        message: 'Tasks must be a list',
      },
    },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

sprintSchema.virtual('progress').get(function () {
  if (!Array.isArray(this.tasks) || this.tasks.length === 0) return 0;
  const completedTasks = this.tasks.filter((task) => task.done === true).length;
  return Math.round((completedTasks / this.tasks.length) * 100);
});

sprintSchema.virtual('status').get(function () {
  if (this.tasks.length && this.progress === 100) return 'completed';
  const dueEnd = new Date(this.deadline);
  dueEnd.setUTCHours(23, 59, 59, 999);
  return dueEnd < new Date() ? 'overdue' : 'active';
});

export default mongoose.model('Sprint', sprintSchema);