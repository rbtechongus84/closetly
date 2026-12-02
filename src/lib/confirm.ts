import { Alert, Platform } from 'react-native';

/** Asks "are you sure?" — native dialog on iPhone, browser confirm on the web. */
export function confirmAction(title: string, message: string, actionLabel: string, onConfirm: () => void): void {
  if (Platform.OS === 'web') {
    if (globalThis.confirm?.(`${title}\n\n${message}`)) onConfirm();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: actionLabel, style: 'destructive', onPress: onConfirm },
  ]);
}
