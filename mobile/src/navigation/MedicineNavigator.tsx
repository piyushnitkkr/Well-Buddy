import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import MedicineListScreen from '../screens/medicines/MedicineListScreen';
import AddMedicineScreen from '../screens/medicines/AddMedicineScreen';
import MedicineDetailScreen from '../screens/medicines/MedicineDetailScreen';

import { Medicine } from '../services/medicineService';

export type MedicineStackParamList = {
  MedicineList: undefined;
  AddMedicine: { prefill?: Record<string, string>; editMedicine?: Medicine } | undefined;
  MedicineDetail: { medicineId: string };
};

const Stack = createNativeStackNavigator<MedicineStackParamList>();

const MedicineNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="MedicineList" component={MedicineListScreen} />
      <Stack.Screen name="AddMedicine" component={AddMedicineScreen} />
      <Stack.Screen name="MedicineDetail" component={MedicineDetailScreen} />
    </Stack.Navigator>
  );
};

export default MedicineNavigator;
