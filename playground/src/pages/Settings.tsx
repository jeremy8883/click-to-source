import {
  Card,
  Container,
  Group,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core'
import { SaveButton } from './SaveButton.tsx'

export const Settings = () => (
  <Container size="sm" py="xl">
    <Stack>
      <Title order={2}>Settings</Title>
      <Card withBorder>
        <Stack>
          <Text>Alt+click anything here to find where it was written.</Text>
          <TextInput label="Name" />
          <Group justify="flex-end">
            <SaveButton />
          </Group>
        </Stack>
      </Card>
    </Stack>
  </Container>
)
