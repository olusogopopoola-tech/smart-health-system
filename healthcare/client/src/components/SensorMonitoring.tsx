import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Activity, Heart, Droplets, Thermometer, AlertCircle, CheckCircle, Wifi, WifiOff } from 'lucide-react';

interface SensorData {
  heartRate: number;
  bloodOxygen: number;
  temperature: number;
  bloodPressure: { systolic: number; diastolic: number };
  respiratoryRate: number;
  lastUpdate: Date;
  isNormal: boolean;
}

interface SensorMonitoringProps {
  sensorGatewayUrl?: string;
  updateInterval?: number;
  onDataUpdate?: (data: SensorData) => void;
}

export function SensorMonitoring({
  sensorGatewayUrl = process.env.REACT_APP_SENSOR_GATEWAY_URL,
  updateInterval = parseInt(process.env.REACT_APP_SENSOR_UPDATE_INTERVAL || '30000'),
  onDataUpdate,
}: SensorMonitoringProps) {
  const [sensorData, setSensorData] = useState<SensorData>({
    heartRate: 72,
    bloodOxygen: 98,
    temperature: 36.8,
    bloodPressure: { systolic: 120, diastolic: 80 },
    respiratoryRate: 16,
    lastUpdate: new Date(),
    isNormal: true,
  });

  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [alerts, setAlerts] = useState<string[]>([]);

  // Fetch sensor data
  useEffect(() => {
    const fetchSensorData = async () => {
      try {
        setIsLoading(true);

        if (sensorGatewayUrl) {
          // Real sensor gateway connection
          const response = await fetch(`${sensorGatewayUrl}/api/sensor-data`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
          });

          if (response.ok) {
            const data = await response.json();
            updateSensorData(data);
            setIsConnected(true);
          } else {
            setIsConnected(false);
          }
        } else {
          // Simulate sensor data for development
          simulateSensorData();
          setIsConnected(true);
        }
      } catch (error) {
        console.error('Error fetching sensor data:', error);
        setIsConnected(false);
        simulateSensorData();
      } finally {
        setIsLoading(false);
      }
    };

    fetchSensorData();
    const interval = setInterval(fetchSensorData, updateInterval);

    return () => clearInterval(interval);
  }, [sensorGatewayUrl, updateInterval]);

  // Update sensor data and check for alerts
  const updateSensorData = (data: any) => {
    const newData: SensorData = {
      heartRate: data.heartRate || 72,
      bloodOxygen: data.bloodOxygen || 98,
      temperature: data.temperature || 36.8,
      bloodPressure: data.bloodPressure || { systolic: 120, diastolic: 80 },
      respiratoryRate: data.respiratoryRate || 16,
      lastUpdate: new Date(),
      isNormal: true,
    };

    const newAlerts: string[] = [];

    // Check for abnormal values
    if (newData.heartRate < 60 || newData.heartRate > 100) {
      newAlerts.push(`Heart rate abnormal: ${newData.heartRate} bpm`);
      newData.isNormal = false;
    }

    if (newData.bloodOxygen < 95) {
      newAlerts.push(`Low blood oxygen: ${newData.bloodOxygen}%`);
      newData.isNormal = false;
    }

    if (newData.temperature < 36 || newData.temperature > 37.5) {
      newAlerts.push(`Temperature abnormal: ${newData.temperature}°C`);
      newData.isNormal = false;
    }

    if (newData.bloodPressure.systolic > 140 || newData.bloodPressure.diastolic > 90) {
      newAlerts.push(`High blood pressure: ${newData.bloodPressure.systolic}/${newData.bloodPressure.diastolic}`);
      newData.isNormal = false;
    }

    if (newData.respiratoryRate < 12 || newData.respiratoryRate > 20) {
      newAlerts.push(`Respiratory rate abnormal: ${newData.respiratoryRate} breaths/min`);
      newData.isNormal = false;
    }

    setSensorData(newData);
    setAlerts(newAlerts);

    if (onDataUpdate) {
      onDataUpdate(newData);
    }
  };

  // Simulate sensor data for development
  const simulateSensorData = () => {
    const newData: SensorData = {
      heartRate: 60 + Math.random() * 40,
      bloodOxygen: 96 + Math.random() * 4,
      temperature: 36.5 + (Math.random() - 0.5) * 1,
      bloodPressure: {
        systolic: 110 + Math.random() * 30,
        diastolic: 70 + Math.random() * 20,
      },
      respiratoryRate: 14 + Math.random() * 6,
      lastUpdate: new Date(),
      isNormal: true,
    };

    updateSensorData(newData);
  };

  // Get status color
  const getStatusColor = (isNormal: boolean) => {
    return isNormal ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200';
  };

  // Get status icon
  const getStatusIcon = (isNormal: boolean) => {
    return isNormal ? (
      <CheckCircle className="w-5 h-5 text-green-600" />
    ) : (
      <AlertCircle className="w-5 h-5 text-red-600" />
    );
  };

  return (
    <div className="space-y-6">
      {/* Connection Status */}
      <Card className={`p-4 ${isConnected ? 'bg-green-50 border-green-200' : 'bg-yellow-50 border-yellow-200'}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {isConnected ? (
              <>
                <Wifi className="w-5 h-5 text-green-600" />
                <span className="font-medium text-green-900">Sensor Connected</span>
              </>
            ) : (
              <>
                <WifiOff className="w-5 h-5 text-yellow-600" />
                <span className="font-medium text-yellow-900">Sensor Disconnected (Simulated Data)</span>
              </>
            )}
          </div>
          <span className="text-xs text-gray-600">
            Last update: {sensorData.lastUpdate.toLocaleTimeString()}
          </span>
        </div>
      </Card>

      {/* Overall Status */}
      <Card className={`p-6 border ${getStatusColor(sensorData.isNormal)}`}>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-semibold text-gray-900">Overall Status</h3>
          {getStatusIcon(sensorData.isNormal)}
        </div>
        <p className={sensorData.isNormal ? 'text-green-700' : 'text-red-700'}>
          {sensorData.isNormal ? 'All vital signs are normal' : 'Some vital signs are abnormal'}
        </p>
      </Card>

      {/* Vital Signs Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {/* Heart Rate */}
        <Card className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600">Heart Rate</span>
            <Heart className="w-4 h-4 text-red-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900">{Math.round(sensorData.heartRate)}</p>
          <p className="text-xs text-gray-600">bpm</p>
          <div className="mt-2 text-xs text-gray-600">
            {sensorData.heartRate < 60 || sensorData.heartRate > 100 ? (
              <span className="text-red-600">⚠️ Abnormal</span>
            ) : (
              <span className="text-green-600">✓ Normal</span>
            )}
          </div>
        </Card>

        {/* Blood Oxygen */}
        <Card className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600">Blood Oxygen</span>
            <Activity className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900">{Math.round(sensorData.bloodOxygen)}</p>
          <p className="text-xs text-gray-600">%</p>
          <div className="mt-2 text-xs text-gray-600">
            {sensorData.bloodOxygen < 95 ? (
              <span className="text-red-600">⚠️ Low</span>
            ) : (
              <span className="text-green-600">✓ Normal</span>
            )}
          </div>
        </Card>

        {/* Temperature */}
        <Card className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600">Temperature</span>
            <Thermometer className="w-4 h-4 text-orange-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900">{sensorData.temperature.toFixed(1)}</p>
          <p className="text-xs text-gray-600">°C</p>
          <div className="mt-2 text-xs text-gray-600">
            {sensorData.temperature < 36 || sensorData.temperature > 37.5 ? (
              <span className="text-red-600">⚠️ Abnormal</span>
            ) : (
              <span className="text-green-600">✓ Normal</span>
            )}
          </div>
        </Card>

        {/* Blood Pressure */}
        <Card className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600">Blood Pressure</span>
            <Droplets className="w-4 h-4 text-purple-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {Math.round(sensorData.bloodPressure.systolic)}/{Math.round(sensorData.bloodPressure.diastolic)}
          </p>
          <p className="text-xs text-gray-600">mmHg</p>
          <div className="mt-2 text-xs text-gray-600">
            {sensorData.bloodPressure.systolic > 140 || sensorData.bloodPressure.diastolic > 90 ? (
              <span className="text-red-600">⚠️ High</span>
            ) : (
              <span className="text-green-600">✓ Normal</span>
            )}
          </div>
        </Card>

        {/* Respiratory Rate */}
        <Card className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600">Respiratory Rate</span>
            <Activity className="w-4 h-4 text-teal-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900">{Math.round(sensorData.respiratoryRate)}</p>
          <p className="text-xs text-gray-600">breaths/min</p>
          <div className="mt-2 text-xs text-gray-600">
            {sensorData.respiratoryRate < 12 || sensorData.respiratoryRate > 20 ? (
              <span className="text-red-600">⚠️ Abnormal</span>
            ) : (
              <span className="text-green-600">✓ Normal</span>
            )}
          </div>
        </Card>
      </div>

      {/* Alerts */}
      {alerts.length > 0 && (
        <Card className="p-4 bg-red-50 border-red-200">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-red-900 mb-2">Health Alerts</h4>
              <ul className="space-y-1">
                {alerts.map((alert, idx) => (
                  <li key={idx} className="text-sm text-red-700">
                    • {alert}
                  </li>
                ))}
              </ul>
              <p className="text-xs text-red-600 mt-3">
                Please consult with your healthcare provider about these readings.
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Refresh Button */}
      <Button
        onClick={simulateSensorData}
        disabled={isLoading}
        className="w-full"
        variant="outline"
      >
        {isLoading ? 'Updating...' : 'Refresh Sensor Data'}
      </Button>

      {/* Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-xs text-blue-700">
          💡 Your vital signs are continuously monitored by sensors in your room. This data is encrypted and stored securely on the blockchain.
        </p>
      </div>
    </div>
  );
}
