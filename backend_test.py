import requests
import sys
import json
from datetime import datetime

class FiveMPanelAPITester:
    def __init__(self, base_url="https://fivem-panel-1.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            test_headers.update(headers)

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=10)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
                except:
                    print(f"   Response: {response.text[:200]}...")
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:300]}...")
                self.failed_tests.append({
                    'name': name,
                    'expected': expected_status,
                    'actual': response.status_code,
                    'response': response.text[:300]
                })

            return success, response.json() if response.content else {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.failed_tests.append({
                'name': name,
                'error': str(e)
            })
            return False, {}

    def test_authentication(self):
        """Test authentication endpoints"""
        print("\n" + "="*50)
        print("TESTING AUTHENTICATION")
        print("="*50)
        
        # Test login with correct credentials
        success, response = self.run_test(
            "Login with correct credentials",
            "POST",
            "auth/login",
            200,
            data={"username": "admin", "password": "admin123"}
        )
        
        if success and 'token' in response:
            self.token = response['token']
            print(f"✅ Token obtained: {self.token[:20]}...")
            return True
        else:
            print("❌ Failed to get authentication token")
            return False

        # Test login with incorrect credentials
        self.run_test(
            "Login with incorrect credentials",
            "POST", 
            "auth/login",
            401,
            data={"username": "admin", "password": "wrongpassword"}
        )

    def test_server_management(self):
        """Test server management endpoints"""
        print("\n" + "="*50)
        print("TESTING SERVER MANAGEMENT")
        print("="*50)
        
        # Test get server status
        self.run_test(
            "Get server status",
            "GET",
            "server/status",
            200
        )
        
        # Test server restart
        self.run_test(
            "Restart server",
            "POST",
            "server/restart",
            200
        )
        
        # Test server stop
        self.run_test(
            "Stop server",
            "POST",
            "server/stop",
            200
        )
        
        # Test server start
        self.run_test(
            "Start server",
            "POST",
            "server/start",
            200
        )

    def test_player_management(self):
        """Test player management endpoints"""
        print("\n" + "="*50)
        print("TESTING PLAYER MANAGEMENT")
        print("="*50)
        
        # Test get players
        success, response = self.run_test(
            "Get players list",
            "GET",
            "players",
            200
        )
        
        # Get a player ID for testing actions
        player_id = None
        if success and response and len(response) > 0:
            player_id = response[0].get('id')
            print(f"   Using player ID for testing: {player_id}")
        
        if player_id:
            # Test kick player
            self.run_test(
                "Kick player",
                "POST",
                f"players/{player_id}/kick",
                200,
                data={"action": "kick", "reason": "Test kick"}
            )
            
            # Test ban player
            self.run_test(
                "Ban player",
                "POST",
                f"players/{player_id}/ban",
                200,
                data={"action": "ban", "reason": "Test ban"}
            )
            
            # Test whitelist player
            self.run_test(
                "Whitelist player",
                "POST",
                f"players/{player_id}/whitelist",
                200
            )
        else:
            print("⚠️  No player ID available for testing player actions")

    def test_resource_management(self):
        """Test resource management endpoints"""
        print("\n" + "="*50)
        print("TESTING RESOURCE MANAGEMENT")
        print("="*50)
        
        # Test get resources
        success, response = self.run_test(
            "Get resources list",
            "GET",
            "resources",
            200
        )
        
        # Get a resource name for testing actions
        resource_name = None
        if success and response and len(response) > 0:
            resource_name = response[0].get('name')
            print(f"   Using resource name for testing: {resource_name}")
        
        if resource_name:
            # Test restart resource
            self.run_test(
                "Restart resource",
                "POST",
                f"resources/{resource_name}/restart",
                200
            )
            
            # Test stop resource
            self.run_test(
                "Stop resource",
                "POST",
                f"resources/{resource_name}/stop",
                200
            )
        else:
            print("⚠️  No resource name available for testing resource actions")

    def test_logs(self):
        """Test logs endpoints"""
        print("\n" + "="*50)
        print("TESTING LOGS")
        print("="*50)
        
        # Test get logs
        self.run_test(
            "Get logs",
            "GET",
            "logs",
            200
        )

    def test_unauthorized_access(self):
        """Test endpoints without authentication"""
        print("\n" + "="*50)
        print("TESTING UNAUTHORIZED ACCESS")
        print("="*50)
        
        # Temporarily remove token
        original_token = self.token
        self.token = None
        
        # Test accessing protected endpoint without token
        self.run_test(
            "Access server status without token",
            "GET",
            "server/status",
            401
        )
        
        # Restore token
        self.token = original_token

    def print_summary(self):
        """Print test summary"""
        print("\n" + "="*60)
        print("TEST SUMMARY")
        print("="*60)
        print(f"Total tests run: {self.tests_run}")
        print(f"Tests passed: {self.tests_passed}")
        print(f"Tests failed: {self.tests_run - self.tests_passed}")
        print(f"Success rate: {(self.tests_passed/self.tests_run)*100:.1f}%")
        
        if self.failed_tests:
            print("\n❌ FAILED TESTS:")
            for i, test in enumerate(self.failed_tests, 1):
                print(f"\n{i}. {test['name']}")
                if 'error' in test:
                    print(f"   Error: {test['error']}")
                else:
                    print(f"   Expected: {test['expected']}, Got: {test['actual']}")
                    print(f"   Response: {test['response']}")
        
        return self.tests_passed == self.tests_run

def main():
    print("🚀 Starting FiveM Panel API Tests")
    print(f"Testing against: https://fivem-panel-1.preview.emergentagent.com/api")
    
    tester = FiveMPanelAPITester()
    
    # Run all tests
    if not tester.test_authentication():
        print("❌ Authentication failed, stopping tests")
        return 1
    
    tester.test_server_management()
    tester.test_player_management()
    tester.test_resource_management()
    tester.test_logs()
    tester.test_unauthorized_access()
    
    # Print final summary
    success = tester.print_summary()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())