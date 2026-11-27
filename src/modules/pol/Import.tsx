// Import for the Policy Atlas: an obligation library, a policy list or a control set, through the kit's dialog.
import { ImportDialog as Generic } from '../kit/ImportDialog';
export function ImportDialog({ close }: { close(): void }) {
  return <Generic close={close} first="obligation" order="Import owners and systems first, so the other kinds can name them." />;
}
