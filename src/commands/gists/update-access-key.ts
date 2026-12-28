import { GISTS_BASE_URL } from '../../constants';
import { GistCommands } from '../extension-commands';
import { workspace } from 'vscode';

const updateAccessKey: CommandInitializer = (
  _config: Configuration,
  services: Services,
  utils: Utils
): [Command, CommandFn] => {
  const { gists, logger } = services;

  const command = GistCommands.UpdateAccessKey;

  const commandFn = (): void => {
    try {
      const config = workspace.getConfiguration('gist');
      const token = config.get<string>('githubToken', '');
      if (token) {
        gists.configure({ key: token, url: GISTS_BASE_URL });
      } else {
        gists.configure({
          key: undefined,
          url: undefined
        });
      }
      logger.debug('updated access key');
    } catch (err) {
      const error: Error = err as Error;
      logger.error(`${command} > ${error && error.message}`);
      utils.notify.error('Could Not Update Access Key', error.message);
    }
  };

  return [command, commandFn];
};

export { updateAccessKey };
