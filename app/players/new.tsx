import { router } from 'expo-router';

import { Screen } from '@/components/Screen';
import { useRepositories } from '@/db/DatabaseProvider';
import type { PlayerInput } from '@/db/repositories/playerRepository';
import { useTranslation } from '@/i18n/useTranslation';
import { PlayerForm } from '@/players/PlayerForm';

export default function NewPlayerScreen() {
  const { t } = useTranslation();
  const { players } = useRepositories();

  const createPlayer = async (values: PlayerInput) => {
    await players.create(values);
    router.back();
  };

  return (
    <Screen title={t('playerForm.newTitle')}>
      <PlayerForm isNameTaken={players.isNameTaken} onSubmit={createPlayer} />
    </Screen>
  );
}
