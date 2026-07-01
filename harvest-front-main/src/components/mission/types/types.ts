export interface Waypoint {
  lat: number;
  lng: number;
  alt: number;
  action: 'takeoff' | 'survey' | 'orbit' | 'transit' | 'photo' | 'rtl';
  tree_id?: string;
  heading?: number;
}

export interface FlightPlan {
  waypoints: Waypoint[];
  heading_deg: number;
  line_spacing_m: number;
  cam_trigger_dist_m: number;
  segments_count: number;
  waypoints_file_content: string;
  geo_json: any;
  energy_estimate_wh: number;
  duration_seconds: number;
}

export interface Mission {
  id: string;
  field_id: string;
  created_by?: string;
  type: string;
  state: string;
  params?: {
    altitude?: number;
    overlap?: number;
    speed?: number;
    gsd_cm?: number;
    custom_param?: string;
  };
  flight_plan?: any;
  created_at: string;
  updated_at?: string;
  field_name?: string;
}

export interface Field {
  id: string;
  user_id?: string;
  name: string;
  crop_type: 'wheat' | 'olive' | 'date_palm';
  geometry: {
    type: 'Polygon';
    coordinates: number[][][];
  };
  area_hectares?: number;  
  area_ha?: number;        
  created_at: string;
}

export interface Drone {
  id: string;
  tenant_id: string;
  name: string;
  model: string;
  serial: string;
  cert_id: string;
  camera_specs: {
    sensor_w_mm: number;
    sensor_h_mm: number;
    focal_mm: number;
    img_w_px: number;
    img_h_px: number;
  };
  battery_specs: {
    capacity_mah: number;
    voltage: number;
    reserve_pct: number;
  };
  status: 'offline' | 'idle' | 'in_flight' | 'maintenance';
}

export interface Result {
  id: string;
  tenant_id: string;
  mission_id: string;
  model_id: string;
  detections: {
    id: string;
    class: string;
    confidence: number;
    bbox: [number, number, number, number];
    gps: { lat: number; lng: number };
    image_url: string;
  }[];
  metrics: {
    healthy_pct: number;
    diseased_pct: number;
    tree_count: number;
    scanned_area_ha: number;
  };
  recommendations: string[];
}