import { window, workspace } from 'vscode';

import { getListener, Listeners } from './extension-listeners';

const getToken = (): string | undefined => {
  const config = workspace.getConfiguration('gist');
  const token = config.get<string>('githubToken', '');
  return token || undefined;
};

const onDidSaveTextDocument: ListenerInitializer = (
  _config: Configuration,
  services: Services,
  utils: Utils
): [Listener, ListenerFn] => {
  const { gists, logger } = services;
  const listener = Listeners.OnDidSaveTextDocument;
  const listenerStr = getListener(listener);
  const listenerFn = async (doc: GistTextDocument): Promise<void> => {
    let file = '';
    try {
      // Ensure token is configured before saving
      const token = getToken();
      if (token) {
        gists.configure({ key: token, url: 'https://api.github.com' });
      }

      const editor = window.activeTextEditor;
      const { id, filename, content } = utils.files.extractTextDocumentDetails(
        doc,
        editor
      );
      file = `"${filename}" `;
      if (id) {
        logger.info(`Saving "${filename}"`);
        await gists.updateGist(id, filename, content);
        utils.notify.info(`Saved "${filename}"`);
      } else {
        logger.info(`"${doc.fileName}" Not a Gist`);
      }
    } catch (err) {
      const error: Error = err as Error;
      logger.error(`${listenerStr} > ${error && error.message}`);
      if (error && error.message === 'Not Found') {
        utils.notify.error(
          `Could Not Save ${file}`,
          `Reason: ${error.message}`
        );
      } else if (error && error.message === 'Please configure your GitHub token first') {
        utils.notify.error('Authentication Required', 'Please configure your GitHub token first');
      }
    }
  };

  return [listener, listenerFn];
};

export { onDidSaveTextDocument };
