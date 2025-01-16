import { v4 as uuidv4 } from "uuid";

const usersData = [
  {
    uuid: uuidv4(),
    email: "user1@example.com",
    phone: "1234567890",
    firstName: "John",
    lastName: "Doe",
    hasUsedFreeStory: false,
  },
  {
    uuid: uuidv4(),
    email: "user2@example.com",
    phone: "0987654321",
    firstName: "Jane",
    lastName: "Smith",
    hasUsedFreeStory: false,
  },
  {
    uuid: uuidv4(),
    email: "user3@example.com",
    phone: "0987654312",
    firstName: "Bob",
    lastName: "Johnson",
    hasUsedFreeStory: false,
  },
];

const subscriptionsData: {
  id: string;
  userUuid: string;
  interval: "weekly" | "monthly";
  totalStories: number;
  storiesLeft: number;
  isActive: boolean;
}[] = [
  {
    id: uuidv4(),
    userUuid: usersData[0].uuid,
    interval: "monthly",
    totalStories: 10,
    storiesLeft: 10,
    isActive: true,
  },
  {
    id: uuidv4(),
    userUuid: usersData[1].uuid,
    interval: "weekly",
    totalStories: 5,
    storiesLeft: 5,
    isActive: false,
  },
];

const oneTimePurchasesData: {
  id: string;
  userUuid: string;
  type: "top-up" | "lifetime";
  totalStories: number;
  storiesLeft: number;
}[] = [
  {
    id: uuidv4(),
    userUuid: usersData[0].uuid,
    type: "top-up",
    totalStories: 5,
    storiesLeft: 5,
  },
  {
    id: uuidv4(),
    userUuid: usersData[1].uuid,
    type: "lifetime",
    totalStories: 15,
    storiesLeft: 10,
  },
];

export { usersData, subscriptionsData, oneTimePurchasesData };
