export type UserRole = 'customer' | 'provider';

export interface BaseUser {
  uid: string;
  email: string;
  name: string;
  displayName: string;
  photoURL: string;
  role: UserRole;
}

export interface Customer extends BaseUser {
  role: 'customer';
}

export interface Provider extends BaseUser {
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
    timestamp: string;
}

export interface Conversation {
    id: string;
    userId: string;
    userName: string;
    userAvatar: string;
    lastMessage: string;
    lastMessageTime: string;
    messages: Message[];
}
