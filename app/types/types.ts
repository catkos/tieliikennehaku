export interface CameraPreset {
  id: string;
  presentationName?: string;
  inCollection?: boolean;
  resolution?: string;
  directionCode?: string;
  imageUrl?: string;
  direction?: string;
}

export interface CameraNames {
  fi: string;
  sv?: string;
  en?: string;
}

export interface CameraDetailsProperties {
  id: string;
  name: string;
  names: CameraNames;
  municipality?: string;
  municipalityCode?: number;
  province?: string;
  provinceCode?: number;
  presets: CameraPreset[];
  cameraType?: string;
  collectionStatus?: string;
  dataUpdatedTime?: string;
}

export interface CameraDetails {
  type: string;
  id: string;
  geometry: {
    type: string;
    coordinates: number[];
  };
  properties: CameraDetailsProperties;
}

export interface CameraProperties {
  id: string;
  name: string;
  municipality?: string;
  presets: Array<{
    id: string;
    inCollection: boolean;
  }>;
}

export interface CameraFeature {
  type: string;
  id: string;
  geometry: {
    type: string;
    coordinates: number[];
  };
  properties: CameraProperties;
  details: CameraDetails;
  latestModified: string;
}

export interface CameraApiResponse {
  cameras: CameraFeature[];
}
