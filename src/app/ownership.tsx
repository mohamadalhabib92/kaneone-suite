import React from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/kit/theme';
import { Banner, Card, Progress, Row, Screen, T } from '@/kit/ui';
import { BackHeader, NeedPerm } from '@/components/common';
import { figuresAreDemo } from '@/config';
import { can, store } from '@/state';
import { flattenOwnership, ownershipTree, type OwnNode } from '@/lib/ownership';

function pct(n: number): string {
  return Number.isInteger(n) ? `${n} %` : `${n.toFixed(1)} %`;
}

function Branch({ node, sample }: { node: OwnNode; sample: boolean }) {
  const t = useTheme();
  const router = useRouter();
  if (node.kind === 'pays') {
    return (
      <View style={{ gap: 8 }} accessibilityLabel={node.name}>
        <T v="caption" muted>
          {node.name}
        </T>
        <View style={{ marginLeft: 8, paddingLeft: 12, borderLeftWidth: 2, borderLeftColor: t.border, gap: 8 }}>
          {node.children.map((child) => (
            <Branch key={child.id} node={child} sample={sample} />
          ))}
        </View>
      </View>
    );
  }
  const partial = node.kind !== 'groupe' && node.lookThrough < 100;
  const direct = node.direct == null ? '' : `Détention directe ${pct(node.direct)}. `;
  const spoken = `${node.name}. ${direct}Transparence ${pct(node.lookThrough)}.${sample ? ' Exemple.' : ''}`;
  const body = (
    <View style={{ gap: 6 }}>
      <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <View style={{ flex: 1, gap: 2 }}>
          <T style={{ fontWeight: node.kind === 'groupe' ? '800' : '700' }}>{node.name}</T>
          <T v="caption" muted>
            {node.direct == null ? 'Part du groupe' : `Directe ${pct(node.direct)}`}
            {' · '}transparence {pct(node.lookThrough)}
          </T>
        </View>
        <T v="small" tabular color={partial ? t.accent : t.text} style={{ fontWeight: '800' }}>
          {pct(node.lookThrough)}
        </T>
      </Row>
      <Progress value={Math.max(0, Math.min(1, node.lookThrough / 100))} color={partial ? t.accent : t.primary} />
    </View>
  );
  const nested = node.kind === 'spv' && node.children.length > 0;
  return (
    <View style={{ gap: 8 }}>
      {node.href ? (
        <Card a11y={spoken} onPress={() => router.push(node.href!)} accent={partial ? t.accent : undefined}>
          {body}
        </Card>
      ) : (
        <Card accent={partial ? t.accent : undefined}>{body}</Card>
      )}
      {nested ? (
        <View style={{ marginLeft: 8, paddingLeft: 12, borderLeftWidth: 2, borderLeftColor: partial ? t.accent : t.border, gap: 8 }}>
          {node.children.map((child) => (
            <Branch key={child.id} node={child} sample={sample} />
          ))}
        </View>
      ) : (
        node.children.map((child) => <Branch key={child.id} node={child} sample={sample} />)
      )}
    </View>
  );
}

export default function OwnershipScreen() {
  const t = useTheme();
  const role = store.useSelect((s) => s.role);
  const mode = store.useSelect((s) => s.mode);
  const sample = figuresAreDemo(mode);
  const tree = ownershipTree();
  const partial = flattenOwnership(tree).filter((n) => n.kind === 'spv' && n.lookThrough < 100);
  if (!can(role, 'internal')) {
    return (
      <Screen header={<BackHeader title="Détention" />}>
        <NeedPerm perm="internal" what="consulter l’arbre de détention" />
      </Screen>
    );
  }
  return (
    <Screen header={<BackHeader title="Détention" subtitle="Arbre du groupe et pourcentages en transparence" />}>
      {sample ? (
        <Banner
          kind="demo"
          title="Exemple"
          text="Pourcentages calculés sur les entités d’exemple déjà présentes dans l’application. Chaque actif est porté à 100 % par sa société. Ce n’est pas un registre de titres."
        />
      ) : (
        <Banner
          kind="info"
          title="Détention"
          text="Pourcentages calculés sur les entités présentes dans l’application. Chaque actif est porté à 100 % par sa société. Ce n’est pas un registre de titres."
        />
      )}
      <Card>
        <Row style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <View style={{ flex: 1 }}>
            <T v="small" muted>
              Participations partielles
            </T>
            <T v="h2" tabular color={partial.length ? t.accent : t.primary}>
              {partial.length}
            </T>
          </View>
          <T v="caption" muted style={{ flex: 1, textAlign: 'right' }}>
            La barre est la transparence. L’or marque une part inférieure à 100 %.
          </T>
        </Row>
      </Card>
      <Branch node={tree} sample={sample} />
    </Screen>
  );
}
