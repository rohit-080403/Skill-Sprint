export const httpError = (status, message) => Object.assign(new Error(message), { status });

export const notFound = (req, res) => res.status(404).json({ message: 'Route not found' });

export const errorHandler = (err, req, res, next) => {
  if (err.name === 'ValidationError')
    return res.status(400).json({
      message: Object.values(err.errors)
        .map((e) => (e.name === 'CastError' ? `Invalid value for ${e.path}` : e.message))
        .join(', '),
    });
  if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid id' });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Invalid JSON body' });
  if (err.status)  return res.status(err.status).json({ message: err.message });
  console.error(err);
  res.status(500).json({ message: 'Server error' });
};