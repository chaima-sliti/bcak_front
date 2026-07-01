import React, { useState, useEffect, useRef } from 'react';
import { 
  Compass, 
  Settings, 
  History, 
  Play, 
  Bell,
  LogOut,
  ChevronRight
} from 'lucide-react';
import { 
  SimulationTab,
  DashboardTab,
  PlanningTab,
  HistoryTab,
  ParamsTab
} from './components/mission';
import type { Field, Mission, Drone, Result } from './types';

// --- API Configuration ---
const API_BASE_URL = 'http://localhost:8000';

export default function App() {
  // Navigation
  const [currentTab, setCurrentTab] = useState<'dashboard' | 'planifier' | 'simuler' | 'historique' | 'parametres'>('simuler');
  
  // Auth State - Check localStorage on mount
  const [authToken, setAuthToken] = useState<string | null>(() => {
    const token = localStorage.getItem('agri_jwt');
    if (token) {
      console.log('🔍 Found existing token in localStorage');
      return token;
    }
    return null;
  });
  const [userName, setUserName] = useState<string>(localStorage.getItem('agri_email') || '');
  const [tenantName, setTenantName] = useState<string>(localStorage.getItem('agri_tenant') || '');
  
  // Auth Form State
  const [isRegistering, setIsRegistering] = useState<boolean>(false);
  const [authEmail, setAuthEmail] = useState<string>('');
  const [authPassword, setAuthPassword] = useState<string>('');
  const [authFullName, setAuthFullName] = useState<string>('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(false);
  
  // Data State - Initialize with empty arrays (no mock data)
  const [fields, setFields] = useState<Field[]>([]);
  const [drones, setDrones] = useState<Drone[]>([]);
  const [missions, setMissions] = useState<Mission[]>([]);
  const [selectedField, setSelectedField] = useState<Field | null>(null);
  const [selectedDrone, setSelectedDrone] = useState<Drone | null>(null);
  const [selectedMission, setSelectedMission] = useState<Mission | null>(null);
  const [dashboardSummary, setDashboardSummary] = useState<any>({
    kpis: { total_fields: 0, active_drones: 0, average_health: 0, completed_missions: 0, active_missions: 0 },
    alerts: []
  });

  // Selected Result for historic inspection
  const [inspectionResult, setInspectionResult] = useState<Result | null>(null);

  // Field Drawing Editor State
  const [isDrawingField, setIsDrawingField] = useState<boolean>(false);
  const [drawFieldName, setDrawFieldName] = useState<string>('');
  const [drawCropType, setDrawCropType] = useState<'wheat' | 'olive' | 'date_palm'>('olive');
  const [drawVertices, setDrawVertices] = useState<{ x: number; y: number }[]>([]);
  const [mapZoom, setMapZoom] = useState<number>(1);
  const [mapPan, setMapPan] = useState<{ x: number, y: number }>({ x: 0, y: 0 });

  // Mission Composer State
  const [composerType, setComposerType] = useState<'wheat_survey' | 'olive_survey' | 'olive_orchard'>('olive_orchard');
  const [composerGsd, setComposerGsd] = useState<number>(3.0);
  const [composerOverlap, setComposerOverlap] = useState<number>(75);
  const [composerAltitude, setComposerAltitude] = useState<number>(45);
  const [composerSpeed, setComposerSpeed] = useState<number>(4);
  const [composerName, setComposerName] = useState<string>('');

  // Simulation Telemetry and WebSocket State
  const [simulationMissionId, setSimulationMissionId] = useState<string | null>(null);
  const [isArmed, setIsArmed] = useState<boolean>(false);
  const [telemetryPackets, setTelemetryPackets] = useState<any[]>([]);
  const [latestTelemetry, setLatestTelemetry] = useState<any>({
    battery_pct: 0,
    speed_ms: 0,
    gps: { lat: 0, lng: 0, alt: 0 },
    wp_index: 0,
    wp_total: 0,
    photo_counter: 0,
    heading: 0,
    v_speed: 0,
  });

  // Websocket reference
  const wsRef = useRef<WebSocket | null>(null);

  // Parameter Configurations
  const [fcParams, setFcParams] = useState([
    { name: 'AHRS_EKF_TYPE', category: 'AHRS', value: '3', desc: 'Enable EKF3 sensor fusion engine', range: '1 .. 3' },
    { name: 'AHRS_TRIM_X', category: 'AHRS', value: '0.0015', desc: 'Roll auto trim in radians', range: '-0.17 .. 0.17' },
    { name: 'ARMING_CHECK', category: 'ARMING', value: '1', desc: 'All checklist pre-flight verification checks', range: '0 .. 15' },
    { name: 'ARMING_RUDDER', category: 'ARMING', value: '2', desc: 'ArmOrDisarm with rudder configuration', range: '0 .. 2' },
    { name: 'ARSPD_OFFSET', category: 'ARSPD', value: '0', desc: 'Airspeed sensor pitch calibration offset', range: '0 .. 100' },
    { name: 'ARSPD_USE', category: 'ARSPD', value: '1', desc: 'Enable airspeed sensor primary feedback', range: '0 .. 1' },
    { name: 'ATC_ANG_PIT_P', category: 'ATC', value: '4.5', desc: 'Pitch axis angular rate controller gain', range: '3 .. 12' },
    { name: 'ATC_ANG_RLL_P', category: 'ATC', value: '4.2', desc: 'Roll axis angular rate controller gain', range: '3 .. 12' },
    { name: 'BATT_CAPACITY', category: 'BATT', value: '5500', desc: 'Drone battery nominal capacity limit in mAh', range: '1000 .. 25000' },
    { name: 'CAM_TRIGG_DIST', category: 'CAM', value: '12.0', desc: 'Autopilot photo trigger path distance', range: '1 .. 100' }
  ]);
  const [searchParamQuery, setSearchParamQuery] = useState('');
  const [selectedParamCategory, setSelectedParamCategory] = useState('Tous');

  // Interactive local checklist state
  const [checkedCount, setCheckedCount] = useState<number>(0);
  const [checklist, setChecklist] = useState([
    { id: 'signal', text: 'Signal MAVLink Link SITL stable', checked: false },
    { id: 'hud', text: 'Artificial Horizon Calibration complete', checked: false },
    { id: 'gps', text: 'GPS lock 3D Fix (>12 satellites)', checked: false },
    { id: 'boundaries', text: 'PostGIS estate safety polygon geocentres loaded', checked: false },
    { id: 'battery', text: 'Nominal reserve above flight limit (>35%)', checked: false },
    { id: 'winds', text: 'Windspeeds within structure guidelines (<12 m/s)', checked: false },
  ]);

  const [selectedFleetId, setSelectedFleetId] = useState<string>('AL');
  const fleetList = [
    { id: 'AL', name: 'Alpha-1', model: 'Holybro Pixhawk X500', active: true },
    { id: 'BR', name: 'Bravo-2', model: 'FPV Hexacopter DJI 600', active: true },
    { id: 'CH', name: 'Charlie-3', model: 'Sentinel Quadcopter v2', active: false },
    { id: 'DE', name: 'Delta-4', model: 'Agri-Octocopter Pro 8', active: true },
    { id: 'EC', name: 'Echo-5', model: 'Lidar Mapper Carbon X', active: false },
    { id: 'FO', name: 'Foxtrot-6', model: 'Fixed Wing Survey Pro', active: false },
    { id: 'GO', name: 'Golf-7', model: 'Tethered Surveillance Eye', active: true },
  ];

  // --- AUTHENTICATION HANDLERS ---

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmail || !authPassword) {
      setAuthError('Veuillez remplir tous les champs');
      return;
    }
    
    setAuthLoading(true);
    setAuthError(null);

    console.log('🔍 [Frontend] Starting login process...');
    console.log('🔍 [Frontend] Email:', authEmail);

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({ 
          email: authEmail, 
          password: authPassword 
        })
      });
      
      console.log('🔍 [Frontend] Response status:', response.status);
      
      const responseText = await response.text();
      console.log('🔍 [Frontend] Response body:', responseText);
      
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        console.error('❌ [Frontend] Failed to parse JSON:', parseError);
        throw new Error(`Server returned invalid response: ${responseText || 'Empty response'}`);
      }
      
      if (response.ok) {
        const token = data.access_token;
        if (!token) {
          throw new Error('No access token received from server');
        }
        
        console.log('✅ [Frontend] Login successful, token received');
        setAuthToken(token);
        
        localStorage.setItem('agri_jwt', token);
        localStorage.setItem('agri_email', authEmail);
        
        try {
          const userResponse = await fetch(`${API_BASE_URL}/api/auth/me`, {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Accept': 'application/json',
            },
          });
          
          if (userResponse.ok) {
            const userData = await userResponse.json();
            const displayName = userData.full_name || authEmail;
            setUserName(displayName);
            setTenantName(`${displayName}'s Farm`);
            localStorage.setItem('agri_tenant', `${displayName}'s Farm`);
          } else {
            setUserName(authEmail);
            setTenantName('Farm');
            localStorage.setItem('agri_tenant', 'Farm');
          }
        } catch (err) {
          console.warn('Could not fetch user details:', err);
          setUserName(authEmail);
          setTenantName('Farm');
          localStorage.setItem('agri_tenant', 'Farm');
        }
        
        setAuthEmail('');
        setAuthPassword('');
        setAuthFullName('');
      } else {
        setAuthError(data.detail || data.message || `Erreur ${response.status}`);
      }
    } catch (err) {
      console.error('❌ [Frontend] Login error:', err);
      if (err instanceof Error) {
        if (err.message === 'Failed to fetch') {
          setAuthError('❌ Impossible de se connecter au serveur.\n\nVérifiez que:\n1. Le backend est en cours d\'exécution sur http://localhost:8000');
        } else {
          setAuthError(err.message);
        }
      } else {
        setAuthError('Erreur inconnue');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmail || !authPassword || !authFullName) {
      setAuthError('Veuillez remplir tous les champs');
      return;
    }
    
    setAuthLoading(true);
    setAuthError(null);

    console.log('🔍 [Frontend] Starting registration process...');
    console.log('🔍 [Frontend] Email:', authEmail);

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({ 
          email: authEmail, 
          password: authPassword, 
          full_name: authFullName 
        })
      });
      
      console.log('🔍 [Frontend] Register response status:', response.status);
      
      const responseText = await response.text();
      console.log('🔍 [Frontend] Register response body:', responseText);
      
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        console.error('❌ [Frontend] Failed to parse JSON:', parseError);
        throw new Error(`Server returned invalid response: ${responseText || 'Empty response'}`);
      }
      
      if (response.ok) {
        // Auto-login after registration
        const loginResponse = await fetch(`${API_BASE_URL}/api/auth/login`, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
          body: JSON.stringify({ email: authEmail, password: authPassword })
        });
        
        if (loginResponse.ok) {
          const loginData = await loginResponse.json();
          const token = loginData.access_token;
          setAuthToken(token);
          setUserName(authFullName);
          setTenantName(`${authFullName}'s Farm`);
          
          localStorage.setItem('agri_jwt', token);
          localStorage.setItem('agri_email', authEmail);
          localStorage.setItem('agri_tenant', `${authFullName}'s Farm`);
          
          setAuthEmail('');
          setAuthPassword('');
          setAuthFullName('');
        } else {
          setAuthError('Compte créé mais connexion automatique échouée');
        }
      } else {
        setAuthError(data.detail || data.message || `Erreur ${response.status}`);
      }
    } catch (err) {
      console.error('❌ [Frontend] Registration error:', err);
      if (err instanceof Error && err.message === 'Failed to fetch') {
        setAuthError('Impossible de se connecter au serveur. Vérifiez que le backend est en cours d\'exécution.');
      } else {
        setAuthError(err instanceof Error ? err.message : 'Erreur inconnue');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    setAuthToken(null);
    setUserName('');
    setTenantName('');
    localStorage.removeItem('agri_jwt');
    localStorage.removeItem('agri_email');
    localStorage.removeItem('agri_tenant');
    setAuthEmail('');
    setAuthPassword('');
    setAuthFullName('');
    setAuthError(null);
    // Reset data
    setFields([]);
    setMissions([]);
    setSelectedField(null);
    setSelectedMission(null);
    console.log('👋 User logged out');
  };

  // --- DATA FETCHING ---

  const fetchData = async () => {
    if (!authToken) {
      console.log('⏭️ No token, skipping data fetch');
      return;
    }
    
    console.log('🔄 Fetching data from backend...');
    
    try {
      const headers = { 
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      };

      // Fetch fields - using trailing slash
      try {
        console.log('📡 Fetching fields...');
        const resFields = await fetch(`${API_BASE_URL}/api/fields/`, { headers });
        console.log('📡 Fields response status:', resFields.status);
        
        if (resFields.status === 401) {
          console.warn('⚠️ Token expired, logging out...');
          handleLogout();
          return;
        }
        
        if (resFields.ok) {
          const data = await resFields.json();
          console.log('✅ Fields data received:', data);
          
          // Handle both {fields: [...]} and direct array response
          let fieldsData = data.fields || data || [];
          
          // Ensure it's an array
          if (!Array.isArray(fieldsData)) {
            fieldsData = [];
          }
          
          // Normalize fields - convert area_hectares to area_ha for compatibility
          const normalizedFields = fieldsData.map((f: any) => ({
            ...f,
            area_ha: f.area_hectares || f.area_ha || 0,
            name: f.name || 'Champ sans nom'
          }));
          
          console.log('✅ Fields normalisés:', normalizedFields);
          setFields(normalizedFields);
          
          if (normalizedFields.length > 0 && !selectedField) {
            setSelectedField(normalizedFields[0]);
          }
        } else {
          console.warn('⚠️ Failed to fetch fields:', resFields.status);
        }
      } catch (err) {
        console.warn('Could not fetch fields:', err);
      }

      // Fetch missions - IMPORTANT: Normalize mission data
      try {
        console.log('📡 Fetching missions...');
        const resMissions = await fetch(`${API_BASE_URL}/api/missions`, { headers });
        console.log('📡 Missions response status:', resMissions.status);
        
        if (resMissions.ok) {
          const data = await resMissions.json();
          console.log('✅ Missions data received:', data);
          
          // Handle both {missions: [...]} and direct array response
          let missionsData = data.missions || data || [];
          
          // Ensure it's an array
          if (!Array.isArray(missionsData)) {
            missionsData = [];
          }
          
          // Normalize each mission - ensure params exists and has all properties
          const normalizedMissions = missionsData.map((m: any) => {
            // Make sure params is an object
            const params = m.params || {};
            
            return {
              ...m,
              // Ensure params has all required properties
              params: {
                altitude: params.altitude || 0,
                overlap: params.overlap || 0,
                speed: params.speed || 0,
                gsd_cm: params.gsd_cm || 0,
                custom_param: params.custom_param || '',
                ...params
              },
              // Ensure state has a default value
              state: m.state || 'draft',
              // Ensure type has a default value
              type: m.type || 'unknown'
            };
          });
          
          // Sort by date (most recent first)
          const sortedMissions = normalizedMissions.sort((a: any, b: any) => {
            const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
            const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
            return dateB - dateA;
          });
          
          console.log('✅ Missions normalisées:', sortedMissions);
          setMissions(sortedMissions);
        } else {
          console.warn('⚠️ Failed to fetch missions:', resMissions.status);
        }
      } catch (err) {
        console.warn('Could not fetch missions:', err);
      }

    } catch (err) {
      console.warn('Unable to sync with backend:', err);
    }
  };

  // --- HANDLERS FOR SIMULATION TAB ---

  const handleCheck = (id: string) => {
    setChecklist(prevChecklist => 
      prevChecklist.map(item => 
        item.id === id ? { ...item, checked: !item.checked } : item
      )
    );
    // Update checked count
    setCheckedCount(prev => {
      const item = checklist.find(i => i.id === id);
      return item ? (item.checked ? prev - 1 : prev + 1) : prev;
    });
  };

  const handleStartMissionExecution = async () => {
    if (!selectedMission) {
      alert('Aucune mission sélectionnée');
      return;
    }
    
    setIsArmed(true);
    console.log('🚀 Starting mission execution...');
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/missions/${selectedMission.id}/start`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        console.log('✅ Mission started successfully');
        connectWebSocket(selectedMission.id);
        fetchData(); // Refresh data
      } else {
        console.error('❌ Failed to start mission');
        setIsArmed(false);
      }
    } catch (err) {
      console.error('Error starting mission:', err);
      setIsArmed(false);
    }
  };

  const handleAbortMission = async () => {
    if (!selectedMission) {
      alert('Aucune mission sélectionnée');
      return;
    }
    
    setIsArmed(false);
    console.log('🛑 Aborting mission...');
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/missions/${selectedMission.id}/abort`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        console.log('✅ Mission aborted successfully');
        fetchData(); // Refresh data
      } else {
        console.error('❌ Failed to abort mission');
      }
    } catch (err) {
      console.error('Error aborting mission:', err);
    }
  };

  const handleMapCanvasClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!isDrawingField) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(e.clientX - rect.left);
    const y = Math.round(e.clientY - rect.top);
    setDrawVertices([...drawVertices, { x, y }]);
  };

  const handleSaveField = async () => {
    if (drawVertices.length < 3) {
      alert("Veuillez tracer au moins 3 sommets pour délimiter le verger.");
      return;
    }
    
    const scale = 0.0001;
    const originLat = 34.7820;
    const originLng = 10.7420;
    const coords = drawVertices.map(v => [originLng + v.x * scale, originLat - v.y * scale]);
    coords.push(coords[0]);

    const payload = {
      name: drawFieldName || 'Nouveau Champ',
      crop_type: drawCropType,
      geometry: {
        type: 'Polygon',
        coordinates: [coords]
      },
      area_hectares: parseFloat((drawVertices.length * 2.8).toFixed(1))
    };

    console.log('📡 Creating field with payload:', payload);

    try {
      const response = await fetch(`${API_BASE_URL}/api/fields/`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify(payload)
      });
      
      if (response.ok) {
        const newField = await response.json();
        console.log('✅ Field created:', newField);
        setIsDrawingField(false);
        setDrawVertices([]);
        setDrawFieldName('');
        fetchData();
        alert('✅ Champ sauvegardé avec succès!');
      } else {
        const error = await response.text();
        console.error('❌ Error creating field:', error);
        alert('❌ Erreur lors de la sauvegarde du champ: ' + error);
      }
    } catch (err) {
      console.error('Error saving field:', err);
      alert('❌ Erreur de connexion au serveur');
    }
  };

  const handleComposeMissionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedField) {
      alert('Veuillez sélectionner un champ cible.');
      return;
    }

    const payload = {
      field_id: selectedField.id,
      drone_id: selectedDrone?.id || 'drone-holybro-x500',
      type: composerType,
      model_target: 'yolov8_disease_classifier',
      params: {
        gsd_cm: composerGsd,
        overlap: composerOverlap,
        altitude: composerAltitude,
        speed: composerSpeed,
        custom_param: composerName || 'Mission sans nom'
      }
    };

    console.log('📡 Creating mission with payload:', payload);

    try {
      const response = await fetch(`${API_BASE_URL}/api/missions`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify(payload)
      });
      
      if (response.ok) {
        const nextMission = await response.json();
        console.log('✅ Mission created:', nextMission);
        setSelectedMission(nextMission);
        alert('✅ Plan de mission généré avec succès!');
        setCurrentTab('simuler');
        fetchData();
      } else {
        const error = await response.text();
        console.error('❌ Error creating mission:', error);
        alert('❌ Erreur lors de la génération du plan de mission: ' + error);
      }
    } catch (err) {
      console.error('Error composing mission:', err);
      alert('❌ Erreur de connexion au serveur');
    }
  };

  const handleConsultResult = async (missionId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/missions/${missionId}/results`, {
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setInspectionResult(data);
        console.log('✅ Results loaded:', data);
      } else {
        alert('❌ Aucun résultat disponible pour cette mission');
      }
    } catch (err) {
      console.error('Error fetching results:', err);
      alert('❌ Erreur de connexion au serveur');
    }
  };

  const connectWebSocket = (missionId: string) => {
    if (wsRef.current) {
      wsRef.current.close();
    }

    const wsUrl = `ws://localhost:8000/ws/missions/${missionId}/live`;
    console.log('🔌 Connecting WebSocket:', wsUrl);
    
    const socket = new WebSocket(wsUrl);
    wsRef.current = socket;

    socket.onopen = () => {
      console.log('✅ WebSocket connected');
    };

    socket.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        if (message.type === 'telemetry') {
          const packet = message.data;
          setLatestTelemetry(packet);
          setTelemetryPackets(prev => [packet, ...prev.slice(0, 18)]);
        }
      } catch (err) {
        console.error('Error parsing WebSocket message:', err);
      }
    };

    socket.onclose = () => {
      console.log('🔌 WebSocket disconnected');
    };

    socket.onerror = (error) => {
      console.error('WebSocket error:', error);
    };
  };

  // --- EFFECTS ---

  useEffect(() => {
    if (authToken) {
      fetchData();
      const pollInterval = setInterval(fetchData, 10000);
      return () => clearInterval(pollInterval);
    }
  }, [authToken]);

  // --- MAIN APP ---

  if (!authToken) {
    return (
      <div className="min-h-screen bg-[#06080c] text-slate-100 font-sans flex flex-col selection:bg-cyan-500 selection:text-black">
        <div className="flex-grow flex flex-col justify-center items-center py-20 px-4 bg-[#06080c]">
          <div className="w-full max-w-md bg-[#0b0f19] p-8 rounded border border-slate-800 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-cyan-500"></div>
            
            <div className="flex items-center justify-center space-x-3 mb-8">
              <div className="p-2.5 bg-cyan-950/40 rounded border border-cyan-800/50">
                <Compass className="w-8 h-8 text-cyan-400" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-widest text-white font-mono uppercase">AGRI-OWL TERMINAL</h1>
                <p className="text-[10px] text-cyan-500 font-black tracking-widest uppercase">PRECISION AGRICULTURE GROUND CONTROL</p>
              </div>
            </div>

            <h2 className="text-xs font-bold text-white uppercase tracking-widest mb-6 text-center text-slate-400">
              {isRegistering ? 'CRÉER UN COMPTE' : 'CONNEXION COCKPIT DE CONTRÔLE'}
            </h2>

            {authError && (
              <div className="mb-4 p-3 bg-red-950/40 border border-red-800 rounded text-red-400 text-xs text-center font-mono whitespace-pre-line">
                {authError}
              </div>
            )}

            <form onSubmit={isRegistering ? handleRegister : handleLogin} className="space-y-4 text-xs">
              {isRegistering && (
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Nom complet</label>
                  <input 
                    type="text" 
                    value={authFullName} 
                    onChange={e => setAuthFullName(e.target.value)}
                    className="w-full bg-[#06080d] border border-slate-700/80 rounded p-2.5 font-mono text-white focus:outline-none focus:border-cyan-500" 
                    placeholder="ex: Chaima Sliti" 
                    required 
                  />
                </div>
              )}

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Adresse Email</label>
                <input 
                  type="email" 
                  value={authEmail} 
                  onChange={e => setAuthEmail(e.target.value)}
                  className="w-full bg-[#06080d] border border-slate-700/80 rounded p-2.5 font-mono text-white focus:outline-none focus:border-cyan-500" 
                  placeholder="nom@agriowl.com" 
                  required 
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Mot de passe</label>
                <input 
                  type="password" 
                  value={authPassword} 
                  onChange={e => setAuthPassword(e.target.value)}
                  className="w-full bg-[#06080d] border border-slate-700/80 rounded p-2.5 font-mono text-white focus:outline-none focus:border-cyan-500" 
                  placeholder="••••••••" 
                  required 
                />
              </div>

              <button 
                type="submit" 
                disabled={authLoading}
                className="w-full bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-black font-extrabold uppercase py-3 rounded text-[10px] tracking-widest transition-all flex items-center justify-center space-x-2 mt-6 cursor-pointer"
              >
                <span>{authLoading ? 'Chargement...' : (isRegistering ? 'Créer le compte' : 'Accéder à la station')}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </form>

            <div className="mt-6 pt-6 border-t border-slate-900 text-center text-[10px] tracking-wider uppercase">
              <button 
                onClick={() => {
                  setAuthError(null);
                  setIsRegistering(!isRegistering);
                }} 
                className="text-cyan-500 hover:underline font-bold"
              >
                {isRegistering ? "Déjà un compte? Se connecter" : "Nouvel utilisateur? S'enregistrer"}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#06080c] text-slate-100 font-sans flex flex-col selection:bg-cyan-500 selection:text-black">
      {/* HEADER */}
      <header className="bg-[#080c14] border-b border-slate-900 px-4 py-2 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2" onClick={() => setCurrentTab('simuler')}>
            <span className="font-mono text-lg font-black tracking-widest text-[#2563eb] flex items-center">
              AGRI-OWL
            </span>
            <span className="hidden md:inline text-[9px] uppercase tracking-widest text-slate-400 font-bold border-l border-slate-800 pl-2">
              MISSION CONTROL
            </span>
            <span className="flex items-center bg-[#f59e0b]/10 text-[#f59e0b] text-[8px] font-black tracking-wider uppercase px-1.5 py-0.5 rounded border border-[#f59e0b]/30">
              DÉMO
            </span>
          </div>
        </div>

        <nav className="flex space-x-1">
          <button 
            onClick={() => setCurrentTab('dashboard')} 
            className={`px-3 py-1.5 text-xs font-semibold rounded flex items-center space-x-1.5 transition-all cursor-pointer ${currentTab === 'dashboard' ? 'bg-[#1e293b]/70 text-cyan-400 border-b border-cyan-400' : 'text-slate-400 hover:text-slate-100'}`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Tableau de bord</span>
          </button>

          <button 
            onClick={() => setCurrentTab('planifier')} 
            className={`px-3 py-1.5 text-xs font-semibold rounded flex items-center space-x-1.5 transition-all cursor-pointer ${currentTab === 'planifier' ? 'bg-[#1e293b]/70 text-cyan-400 border-b border-cyan-400' : 'text-slate-400 hover:text-slate-100'}`}
          >
            <Play className="w-3.5 h-3.5" />
            <span>Planifier</span>
          </button>

          <button 
            onClick={() => setCurrentTab('simuler')} 
            className={`px-3 py-1.5 text-xs font-semibold rounded flex items-center space-x-1.5 transition-all cursor-pointer ${currentTab === 'simuler' ? 'bg-[#1e293b]/70 text-cyan-400 border-b border-cyan-400' : 'text-slate-400 hover:text-slate-100'}`}
          >
            <Play className="w-3.5 h-3.5" />
            <span>Simuler</span>
          </button>

          <button 
            onClick={() => setCurrentTab('historique')} 
            className={`px-3 py-1.5 text-xs font-semibold rounded flex items-center space-x-1.5 transition-all cursor-pointer ${currentTab === 'historique' ? 'bg-[#1e293b]/70 text-cyan-400 border-b border-cyan-400' : 'text-slate-400 hover:text-slate-100'}`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Historique</span>
          </button>

          <button 
            onClick={() => setCurrentTab('parametres')} 
            className={`px-3 py-1.5 text-xs font-semibold rounded flex items-center space-x-1.5 transition-all cursor-pointer ${currentTab === 'parametres' ? 'bg-[#1e293b]/70 text-cyan-400 border-b border-cyan-400' : 'text-slate-400 hover:text-slate-100'}`}
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Paramètres FC</span>
          </button>
        </nav>

        <div className="flex items-center space-x-4">
          <div className="hidden lg:flex items-center space-x-2 text-[10px] text-slate-400 font-mono">
            <span className="bg-[#111827] px-1.5 py-0.5 rounded border border-slate-800">⌘K</span>
            <div className="relative p-1 hover:text-white cursor-pointer">
              <Bell className="w-3.5 h-3.5 text-slate-300" />
              <span className="absolute -top-0.5 -right-0.5 bg-red-500 w-1.5 h-1.5 rounded-full"></span>
            </div>
          </div>

          <div className="hidden sm:flex flex-col items-end text-[10px] border-l border-slate-800 pl-3">
            <span className="font-bold text-slate-300 tracking-wide">{userName || 'Utilisateur'}</span>
            <span className="text-slate-500 font-medium text-[8px] uppercase tracking-wider">{tenantName || 'Ferme'}</span>
          </div>

          <button 
            onClick={handleLogout} 
            className="bg-[#111827] hover:bg-red-950 border border-slate-800 p-1.5 text-slate-300 rounded transition-all cursor-pointer"
            title="Déconnexion"
          >
            <LogOut className="w-3.5 h-3.5 text-red-400" />
          </button>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="flex-1 flex max-w-full overflow-hidden">
        {currentTab === 'simuler' && (
          <SimulationTab
            fields={fields}
            selectedFleetId={selectedFleetId}
            setSelectedFleetId={setSelectedFleetId}
            latestTelemetry={latestTelemetry}
            isArmed={isArmed}
            setIsArmed={setIsArmed}
            checkedCount={checkedCount}
            checklist={checklist}
            handleCheck={handleCheck}
            handleStartMissionExecution={handleStartMissionExecution}
            handleAbortMission={handleAbortMission}
            isDrawingField={isDrawingField}
            drawVertices={drawVertices}
            handleMapCanvasClick={handleMapCanvasClick}
            fleetList={fleetList}
          />
        )}

        {currentTab === 'dashboard' && (
          <DashboardTab
            fields={fields}
            missions={missions}
          />
        )}

        {currentTab === 'planifier' && (
          <PlanningTab
            fields={fields}
            selectedField={selectedField}
            setSelectedField={setSelectedField}
            isDrawingField={isDrawingField}
            setIsDrawingField={setIsDrawingField}
            drawFieldName={drawFieldName}
            setDrawFieldName={setDrawFieldName}
            drawCropType={drawCropType}
            setDrawCropType={setDrawCropType}
            handleSaveField={handleSaveField}
            handleComposeMissionSubmit={handleComposeMissionSubmit}
            composerName={composerName}
            setComposerName={setComposerName}
            composerType={composerType}
            setComposerType={setComposerType}
            composerAltitude={composerAltitude}
            setComposerAltitude={setComposerAltitude}
            composerOverlap={composerOverlap}
            setComposerOverlap={setComposerOverlap}
            composerSpeed={composerSpeed}
            setComposerSpeed={setComposerSpeed}
            setDrawVertices={setDrawVertices}
          />
        )}

        {currentTab === 'historique' && (
          <HistoryTab
            missions={missions}
            handleConsultResult={handleConsultResult}
            inspectionResult={inspectionResult}
            setInspectionResult={setInspectionResult}
          />
        )}

        {currentTab === 'parametres' && (
          <ParamsTab
            fcParams={fcParams}
            setFcParams={setFcParams}
            selectedParamCategory={selectedParamCategory}
            setSelectedParamCategory={setSelectedParamCategory}
            searchParamQuery={searchParamQuery}
            setSearchParamQuery={setSearchParamQuery}
          />
        )}
      </main>

      {/* FOOTER */}
      <footer className="bg-[#04060a] border-t border-slate-900/60 py-2.5 px-4 text-center text-[8px] text-slate-500 font-mono tracking-widest flex flex-col sm:flex-row items-center justify-between gap-1.5 mt-auto">
        <span>AGRI-OWL GROUND CONTROL STATION TERMINAL V2.4</span>
        <span className="uppercase text-[8px] text-slate-500">AGRI-OWL PLATFORM</span>
      </footer>
    </div>
  );
}