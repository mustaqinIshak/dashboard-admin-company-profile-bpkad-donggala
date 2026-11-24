export interface Bidang {
  id: number;
  nama: string;
  created_at?: string;
  updated_at?: string;
}

export interface UserBidang {
  id: number;
  user_id: number;
  bidang_id: number;
  is_primary: boolean;
  bidang: Bidang;
  created_at?: string;
  updated_at?: string;
}

export interface AssignBidangRequest {
  bidang_id: number;
  is_primary?: boolean;
}

export interface GetUserBidangsResponse {
  success: boolean;
  data: UserBidang[];
  pagination: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
  };
}
