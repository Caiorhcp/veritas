import { ActivityIndicator, FlatList, StyleSheet, View } from "react-native";

import { AppText } from "@/components/atoms/AppText";
import { Button } from "@/components/atoms/Button";
import { useTheme } from "@/theme/useTheme";

import { useProjects, type Project } from "./api";

export function ProjectList() {
  const t = useTheme();
  const { data, isPending, isError, refetch, isRefetching } = useProjects();

  if (isPending) return <ActivityIndicator accessibilityLabel="Loading projects" />;
  if (isError && !data)
    return (
      <View style={{ gap: t.space.md }}>
        <AppText accessibilityRole="alert">Could not load projects.</AppText>
        <Button label="Try again" variant="secondary" onPress={() => refetch()} />
      </View>
    );

  return (
    <FlatList
      data={data}
      keyExtractor={keyExtractor}
      renderItem={renderItem}
      onRefresh={refetch}
      refreshing={isRefetching}
      contentContainerStyle={{ gap: t.space.sm }}
      ListEmptyComponent={<AppText tone="textMuted">No projects yet.</AppText>}
    />
  );
}

// Definidos fora do componente para as linhas da FlatList não re-renderizarem a cada render do pai.
const keyExtractor = (p: Project) => p.id;
const renderItem = ({ item }: { item: Project }) => <ProjectRow project={item} />;

function ProjectRow({ project }: { project: Project }) {
  const t = useTheme();
  return (
    <View
      accessible
      style={[styles.row, t.elevation.raised, { backgroundColor: t.colors.surface, borderRadius: t.radius.md, padding: t.space.lg }]}
    >
      <AppText variant="label">{project.name}</AppText>
      <AppText variant="caption" tone="textMuted">
        {new Date(project.createdAt).toLocaleDateString()}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({ row: { minHeight: 48 } });
