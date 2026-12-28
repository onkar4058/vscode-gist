import { workspace } from 'vscode';

export const getToken = (): string | undefined => {
  const config = workspace.getConfiguration('gist');
  const token = config.get<string>('githubToken', '');
  return token || undefined;
};

export const hasToken = (): boolean => {
  return !!getToken();
};
