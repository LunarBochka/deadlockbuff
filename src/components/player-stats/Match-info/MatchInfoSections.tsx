import AwardStats from './sections/AwardStats';
import DamageSection from './sections/DamageSection';
import DeathsSection from './sections/DeathsSection';
import ItemTimeline from './sections/ItemTimeline';
import NetWorthSection from './sections/NetWorthSection';
import ObjectivesSection from './sections/ObjectivesSection';
import type { MatchSectionsProps } from './types';

function MatchInfoSections({
  metadata,
  players,
  heroesById,
  itemsById,
  accountId,
}: MatchSectionsProps) {
  return (
    <>
      <NetWorthSection players={players} />
      <ItemTimeline players={players} heroesById={heroesById} itemsById={itemsById} />
      <DeathsSection players={players} heroesById={heroesById} />
      <ObjectivesSection metadata={metadata} players={players} accountId={accountId} />
      <DamageSection players={players} metadata={metadata} />
      <AwardStats players={players} />
    </>
  );
}

export { MatchInfoSections };
