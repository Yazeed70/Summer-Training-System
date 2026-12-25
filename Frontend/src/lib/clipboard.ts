import { toast } from 'sonner';
import i18n from '../i18n';

/** Copies a text and resolves to whether it worked. Browsers refuse on plain http, or when the person says no. */
export const copyText = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error('Failed to copy:', err);
    toast.error(i18n.t('errors.copyFailed'));
    return false;
  }
};
