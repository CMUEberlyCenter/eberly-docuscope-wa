import { render } from 'vike/abort';

export const guard = async () => {
  throw render(404);
};
