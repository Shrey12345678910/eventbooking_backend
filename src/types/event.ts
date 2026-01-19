export interface Row {
  name: string;
  totalSeats: number;
  availableSeats: number;
}

export interface Section {
  name: string;
  rows: Row[];
}

export interface Event {
  id: string;
  name: string;
  date: string;
  sections: Section[];
}
