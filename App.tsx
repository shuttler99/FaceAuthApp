/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import 'react-native-reanimated';
import 'react-native-gesture-handler';
import {
  SafeAreaProvider,
} from 'react-native-safe-area-context';
import SignUp from './src/screens/SignUp/SignUp';
import { GestureHandlerRootView } from 'react-native-gesture-handler';




function App() {

  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={{ flex: 1 }}><SignUp /></GestureHandlerRootView>
    </SafeAreaProvider>
  );
}

export default App;

