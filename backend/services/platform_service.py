"""
Platform Service for TikTok and Instagram integration (simulated)
"""
import random
from datetime import datetime
from typing import Optional, Dict, List
from dataclasses import dataclass


@dataclass
class PlatformMessage:
    recipient_id: str
    content: str
    platform: str
    status: str = "pending"
    message_id: Optional[str] = None
    sent_at: Optional[datetime] = None


@dataclass
class PlatformUser:
    user_id: str
    username: str
    display_name: str
    platform: str
    followers: int = 0
    following: int = 0
    bio: str = ""


class PlatformService:
    """Simulated TikTok and Instagram API integration"""
    
    def __init__(self):
        self.connected_accounts: Dict[str, bool] = {
            "tiktok": False,
            "instagram": False,
        }
        self.sent_messages: List[PlatformMessage] = []
    
    def connect_account(self, platform: str, username: str, access_token: str) -> Dict:
        """Simulate connecting a social media account"""
        if platform not in ["tiktok", "instagram"]:
            raise ValueError(f"Unsupported platform: {platform}")
        
        # Simulate connection (always succeeds for demo)
        self.connected_accounts[platform] = True
        
        return {
            "success": True,
            "platform": platform,
            "username": username,
            "connected": True,
            "message": f"Successfully connected {platform} account @{username}",
        }
    
    def disconnect_account(self, platform: str) -> Dict:
        """Simulate disconnecting a social media account"""
        if platform not in ["tiktok", "instagram"]:
            raise ValueError(f"Unsupported platform: {platform}")
        
        self.connected_accounts[platform] = False
        
        return {
            "success": True,
            "platform": platform,
            "connected": False,
            "message": f"Successfully disconnected {platform} account",
        }
    
    def is_connected(self, platform: str) -> bool:
        """Check if a platform account is connected"""
        return self.connected_accounts.get(platform, False)
    
    def send_message(
        self,
        platform: str,
        recipient_username: str,
        content: str,
        simulate_delivery: bool = True,
    ) -> Dict:
        """Simulate sending a direct message"""
        
        if platform not in ["tiktok", "instagram"]:
            raise ValueError(f"Unsupported platform: {platform}")
        
        if not self.connected_accounts[platform]:
            return {
                "success": False,
                "error": f"{platform} account is not connected",
                "message_id": None,
            }
        
        # Validate character limits
        if platform == "instagram":
            max_chars = 125  # Initial message limit
            if len(content) > max_chars:
                return {
                    "success": False,
                    "error": f"Instagram message exceeds {max_chars} characters",
                    "message_id": None,
                }
        
        # Generate a simulated message ID
        message_id = f"{platform}_{random.randint(100000, 999999)}"
        now = datetime.now()
        
        # Create message record
        message = PlatformMessage(
            recipient_id=recipient_username,
            content=content,
            platform=platform,
            status="sent",
            message_id=message_id,
            sent_at=now,
        )
        self.sent_messages.append(message)
        
        result = {
            "success": True,
            "message_id": message_id,
            "platform": platform,
            "recipient": recipient_username,
            "content": content,
            "sent_at": now.isoformat(),
            "status": "sent",
        }
        
        # Simulate delivery after a short delay
        if simulate_delivery:
            result["delivered"] = True
            result["delivered_at"] = now.isoformat()
            
            # Simulate read (30% chance)
            if random.random() < 0.3:
                result["read"] = True
                result["read_at"] = now.isoformat()
            
            # Simulate response (10% chance)
            if random.random() < 0.1:
                responses = [
                    "Thanks for reaching out!",
                    "Interesting, tell me more!",
                    "I'll check it out!",
                    "Thanks!",
                    "Cool, thanks for letting me know!",
                ]
                result["auto_response"] = random.choice(responses)
        
        return result
    
    def send_bulk_messages(
        self,
        platform: str,
        recipients: List[Dict[str, str]],
        content: str,
    ) -> Dict:
        """Simulate sending bulk messages"""
        
        results = {
            "total": len(recipients),
            "sent": 0,
            "failed": 0,
            "failed_recipients": [],
            "message_ids": [],
        }
        
        for recipient in recipients:
            result = self.send_message(
                platform=platform,
                recipient_username=recipient.get("username", ""),
                content=content,
            )
            
            if result.get("success"):
                results["sent"] += 1
                results["message_ids"].append(result["message_id"])
            else:
                results["failed"] += 1
                results["failed_recipients"].append({
                    "username": recipient.get("username"),
                    "error": result.get("error"),
                })
        
        results["status"] = "completed"
        return results
    
    def get_user_profile(self, platform: str, username: str) -> Optional[PlatformUser]:
        """Simulate fetching a user profile"""
        
        if platform not in ["tiktok", "instagram"]:
            return None
        
        # Generate simulated profile data
        return PlatformUser(
            user_id=f"{platform}_{random.randint(1000, 9999)}",
            username=username,
            display_name=username.title().replace("_", " "),
            platform=platform,
            followers=random.randint(100, 100000),
            following=random.randint(50, 5000),
            bio=f"Content creator on {platform}",
        )
    
    def get_connection_status(self) -> Dict:
        """Get status of all platform connections"""
        return {
            "tiktok": {
                "connected": self.connected_accounts["tiktok"],
                "account": None,
            },
            "instagram": {
                "connected": self.connected_accounts["instagram"],
                "account": None,
            },
        }


# Global instance
platform_service = PlatformService()
