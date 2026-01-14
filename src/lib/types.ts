import { Timestamp } from 'firebase/firestore';

export type UserRole = 'customer' | 'provider';

export interface UserProfile {
  uid: string;
  email: string;
  name: string;
  displayName: string;
  photoURL: string;
  role: UserRole;
}

export interface Customer extends UserProfile {
  role: 'customer';
}

export interface Provider extends UserProfile {
  id: string; // id is the same as uid for providers
  role: 'provider';
  category: string;
  location: string;
  rating: number;
  reviews: number;
  bio: string;
  specialties: string[];
  phoneNumber?: string;
}

export type User = Customer | Provider;

export interface Message {
    id: string;
    text: string;
    imageUrl?: string;
    senderId: string;
    senderName: string;
    timestamp: Date | Timestamp;
}

export interface Conversation {
    id: string;
    participants: string[];
    participantDetails: {
        [key: string]: {
            displayName: string;
            photoURL: string;
        }
    }
    lastMessage: string;
    lastMessageTimestamp: Timestamp;
}
