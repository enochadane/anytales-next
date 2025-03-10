import { UserRepository } from "@/repositories/UserRepository";

class UsersService {
  static userRepository = new UserRepository();
  static async getUserInfo(searchParams: any) {
    try {
      return this.userRepository.getUserInfo(searchParams);
    } catch (error) {
      console.error("Error fetching user infor by email: ", error);
      throw error;
    }
  }

  static async updateHasUnlimitedAccess(userUuid: string, value: boolean) {
    try {
      return this.userRepository.updateHasUnlimitedAccess(userUuid, value);
    } catch (error) {
      console.error("Error updating hasUnlimitedAccess: ", error);
      throw error;
    }
  }
}

export default UsersService;
