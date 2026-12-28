import { StatusBarAlignment, window, workspace } from 'vscode';

import { StatusBarCommands } from '../extension-commands';
import { GISTS_BASE_URL } from '../../constants';

const update: CommandInitializer = (
  _config: Configuration,
  services: Services,
  _utils: Utils
): [Command, CommandFn] => {
  const { gists, logger } = services;

  const statusBar = window.createStatusBarItem(StatusBarAlignment.Left);
  statusBar.show();

  const command = StatusBarCommands.Update;

  const commandFn = (): void => {
    try {
      const config = workspace.getConfiguration('gist');
      const token = config.get<string>('githubToken', '');
      const hasToken = !!token;

      if (hasToken) {
        gists.configure({ key: token, url: GISTS_BASE_URL });
      }

      statusBar.text = `GIST ${hasToken ? '[✓]' : '[!]'}`;
      statusBar.tooltip = hasToken
        ? 'GitHub token configured'
        : 'Configure GitHub token in settings (gist.githubToken)';
      statusBar.command = undefined;

      logger.debug('Status Bar Updated');
    } catch (err) {
      const error: Error = err as Error;
      logger.error(`${command} > ${error && error.message}`);
    }
  };

  return [command, commandFn];
};

export { update };
