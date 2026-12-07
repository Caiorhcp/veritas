import { Stack } from "expo-router";

import { Button } from "@/components/atoms/Button";
import { Screen } from "@/components/templates/Screen";
import { signOut } from "@/features/auth/api";
import { ProjectList } from "@/features/projects/ProjectList";

export default function ProjectsScreen() {
  return (
    <Screen>
      <Stack.Screen options={{ title: "Projects" }} />
      <ProjectList />
      <Button label="Sign out" variant="secondary" onPress={signOut} />
    </Screen>
  );
}
