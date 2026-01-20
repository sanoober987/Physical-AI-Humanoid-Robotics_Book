---
sidebar_position: 12
title: Chapter 12 - Vision-Guided Manipulation
description: "Learn to use computer vision for object detection and robotic manipulation guided by visual feedback"
---

# Chapter 12: Vision-Guided Manipulation

## Overview

Vision-guided manipulation represents a crucial intersection of computer vision and robotics, enabling robots to perceive, identify, and interact with objects in their environment. This chapter explores how computer vision techniques can be integrated with robotic manipulation systems to achieve precise, adaptive, and intelligent object interaction.

The integration of vision and manipulation allows robots to operate in unstructured environments where objects are not pre-positioned or precisely located. By using real-time visual feedback, robots can adapt their manipulation strategies, adjust for variations in object pose, and handle novel situations that weren't anticipated during programming.

We'll examine state-of-the-art object detection and pose estimation techniques, discuss how to integrate vision systems with robotic control, and explore practical examples of vision-guided manipulation in robotics applications. The chapter provides hands-on examples of building complete vision-manipulation pipelines.

## Concepts

### Object Detection and Recognition

Object detection and recognition form the foundation of vision-guided manipulation:

- **Instance Segmentation**: Pixel-level identification of object boundaries
- **Pose Estimation**: Determining 6D pose (position and orientation) of objects
- **Category Recognition**: Identifying object classes and types
- **Keypoint Detection**: Locating specific points on objects for grasping
- **Multi-modal Fusion**: Combining RGB, depth, and tactile information

### Visual Servoing

Visual servoing techniques use real-time visual feedback to control robot motion:

- **Position-Based Servoing**: Controlling end-effector pose relative to object
- **Image-Based Servoing**: Controlling image features directly
- **Hybrid Approaches**: Combining position and image-based methods
- **Adaptive Control**: Adjusting control parameters based on visual feedback

### Grasp Planning

Grasp planning algorithms determine optimal grasping points and configurations:

- **Geometric Methods**: Using object shape and surface properties
- **Learning-Based Methods**: Leveraging experience and data
- **Physics Simulation**: Predicting grasp success through simulation
- **Multi-Finger Coordination**: Planning complex manipulations

### Vision-Action Integration

Effective integration requires:

- **Sensor Calibration**: Aligning vision and robot coordinate systems
- **Timing Synchronization**: Coordinating vision and action timing
- **Coordinate Transformation**: Converting between image and robot spaces
- **Error Handling**: Managing failures and uncertainties

## Examples

### Vision-Based Object Detection and Pose Estimation

```python
# vision_manipulation_pipeline.py
import rclpy
from rclpy.node import Node
import cv2
import numpy as np
import torch
import torchvision.transforms as transforms
from sensor_msgs.msg import Image, CameraInfo
from geometry_msgs.msg import Pose, Point, Quaternion
from std_msgs.msg import String
from cv_bridge import CvBridge
from scipy.spatial.transform import Rotation as R

class VisionManipulationNode(Node):
    def __init__(self):
        super().__init__('vision_manipulation_node')

        # Initialize computer vision components
        self.bridge = CvBridge()

        # Load pre-trained models (YOLO, PoseCNN, etc.)
        # For this example, we'll use a mock model
        self.object_detector = self.load_object_detector()
        self.pose_estimator = self.load_pose_estimator()

        # Camera intrinsics
        self.camera_matrix = None
        self.dist_coeffs = None

        # Publishers
        self.detected_objects_pub = self.create_publisher(String, 'detected_objects', 10)
        self.target_pose_pub = self.create_publisher(Pose, 'target_object_pose', 10)

        # Subscribers
        self.image_sub = self.create_subscription(
            Image, '/camera/rgb/image_raw', self.image_callback, 10
        )

        self.camera_info_sub = self.create_subscription(
            CameraInfo, '/camera/rgb/camera_info', self.camera_info_callback, 10
        )

        # Parameters
        self.declare_parameter('target_object', 'object_to_grasp')
        self.declare_parameter('confidence_threshold', 0.7)

        self.get_logger().info('Vision Manipulation Node initialized')

    def load_object_detector(self):
        """Load object detection model (mock implementation)"""
        # In real implementation, load YOLO, Detectron2, etc.
        class MockDetector:
            def detect(self, image):
                # Mock detection - in reality, this would run actual detection
                height, width = image.shape[:2]

                # Return mock detections
                detections = [
                    {
                        'class': 'target_object',
                        'confidence': 0.85,
                        'bbox': [width//2 - 50, height//2 - 50, width//2 + 50, height//2 + 50],
                        'mask': np.ones((height, width), dtype=bool)
                    }
                ]
                return detections

        return MockDetector()

    def load_pose_estimator(self):
        """Load pose estimation model (mock implementation)"""
        class MockPoseEstimator:
            def estimate(self, image, bbox):
                # Mock pose estimation
                x_center = (bbox[0] + bbox[2]) / 2
                y_center = (bbox[1] + bbox[3]) / 2

                # Convert pixel coordinates to 3D pose (requires depth or known object size)
                # For now, return mock pose
                pose = {
                    'translation': np.array([x_center, y_center, 1.0]),  # x, y, z in camera frame
                    'rotation': np.array([[1, 0, 0], [0, 1, 0], [0, 0, 1]])  # Identity rotation
                }
                return pose

        return MockPoseEstimator()

    def camera_info_callback(self, msg):
        """Handle camera calibration info"""
        self.camera_matrix = np.array(msg.k).reshape(3, 3)
        self.dist_coeffs = np.array(msg.d)

    def image_callback(self, msg):
        """Process incoming camera image"""
        try:
            # Convert ROS Image to OpenCV
            cv_image = self.bridge.imgmsg_to_cv2(msg, desired_encoding='bgr8')

            # Run object detection
            detections = self.object_detector.detect(cv_image)

            # Process detections
            target_object = self.get_parameter('target_object').value
            confidence_threshold = self.get_parameter('confidence_threshold').value

            for detection in detections:
                if (detection['class'] == target_object and
                    detection['confidence'] > confidence_threshold):

                    # Estimate pose
                    pose = self.pose_estimator.estimate(cv_image, detection['bbox'])

                    # Convert to ROS Pose message
                    ros_pose = self.convert_to_ros_pose(pose)

                    # Publish detected object info
                    obj_info = {
                        'class': detection['class'],
                        'confidence': detection['confidence'],
                        'bbox': detection['bbox'],
                        'pose': ros_pose
                    }

                    obj_msg = String()
                    obj_msg.data = str(obj_info)
                    self.detected_objects_pub.publish(obj_msg)

                    # Publish target pose for manipulation
                    self.target_pose_pub.publish(ros_pose)

                    self.get_logger().info(f'Detected {target_object} with confidence {detection["confidence"]:.2f}')

                    # Visualize detection (optional)
                    self.visualize_detection(cv_image, detection)

                    break  # Process first detection that meets criteria

        except Exception as e:
            self.get_logger().error(f'Error processing image: {e}')

    def convert_to_ros_pose(self, pose_data):
        """Convert pose data to ROS Pose message"""
        pose_msg = Pose()

        # Translation
        translation = pose_data['translation']
        pose_msg.position.x = float(translation[0])
        pose_msg.position.y = float(translation[1])
        pose_msg.position.z = float(translation[2])

        # Rotation (convert rotation matrix to quaternion)
        rotation_matrix = pose_data['rotation']
        r = R.from_matrix(rotation_matrix)
        quat = r.as_quat()

        pose_msg.orientation.x = quat[0]
        pose_msg.orientation.y = quat[1]
        pose_msg.orientation.z = quat[2]
        pose_msg.orientation.w = quat[3]

        return pose_msg

    def visualize_detection(self, image, detection):
        """Draw detection results on image (for debugging)"""
        bbox = detection['bbox']
        class_name = detection['class']
        confidence = detection['confidence']

        # Draw bounding box
        cv2.rectangle(image, (int(bbox[0]), int(bbox[1])), (int(bbox[2]), int(bbox[3])), (0, 255, 0), 2)

        # Draw label
        label = f'{class_name}: {confidence:.2f}'
        cv2.putText(image, label, (int(bbox[0]), int(bbox[1])-10),
                   cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 255, 0), 2)

        # Display image (optional)
        cv2.imshow('Vision Detection', image)
        cv2.waitKey(1)

def main(args=None):
    rclpy.init(args=args)

    node = VisionManipulationNode()

    try:
        rclpy.spin(node)
    except KeyboardInterrupt:
        node.get_logger().info('Shutting down Vision Manipulation Node')
    finally:
        cv2.destroyAllWindows()
        node.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

### Grasp Planning and Execution

```python
import numpy as np
from scipy.spatial import distance
from geometry_msgs.msg import Pose, Point
import open3d as o3d

class GraspPlanner:
    def __init__(self):
        self.min_grasp_width = 0.02  # meters
        self.max_grasp_width = 0.10  # meters
        self.approach_distance = 0.15  # meters
        self.grasp_depth = 0.05  # meters

    def plan_grasp(self, object_mesh, object_pose):
        """Plan optimal grasp for an object"""
        # Convert mesh to point cloud for analysis
        pcd = object_mesh.sample_points_uniformly(number_of_points=1000)

        # Find potential grasp points
        grasp_candidates = self.find_grasp_candidates(pcd)

        # Evaluate grasp quality for each candidate
        best_grasp = None
        best_score = -1

        for candidate in grasp_candidates:
            score = self.evaluate_grasp_quality(candidate, pcd)
            if score > best_score:
                best_score = score
                best_grasp = candidate

        if best_grasp is not None:
            # Convert to full grasp pose
            grasp_pose = self.create_grasp_pose(best_grasp, object_pose)
            return grasp_pose, best_score
        else:
            return None, 0

    def find_grasp_candidates(self, pcd):
        """Find potential grasp points on object surface"""
        points = np.asarray(pcd.points)
        normals = np.asarray(pcd.normals) if len(pcd.normals) > 0 else None

        candidates = []

        # Simple approach: find points with upward-facing normals
        for i, point in enumerate(points):
            if normals is not None:
                normal = normals[i]
                # Prefer points with normals pointing somewhat upward (for top-down grasp)
                if normal[2] > 0.5:  # Normal z-component > 0.5
                    candidates.append({
                        'position': point,
                        'normal': normal
                    })
            else:
                # If no normals available, just use point position
                candidates.append({
                    'position': point,
                    'normal': np.array([0, 0, 1])  # Assume upward
                })

        return candidates

    def evaluate_grasp_quality(self, candidate, pcd):
        """Evaluate quality of a grasp candidate"""
        pos = candidate['position']
        normal = candidate['normal']

        # Check if grasp is geometrically feasible
        grasp_width = self.estimate_grasp_width(pos, pcd)

        if not (self.min_grasp_width <= grasp_width <= self.max_grasp_width):
            return -1  # Invalid grasp width

        # Calculate score based on multiple factors
        stability_score = self.calculate_stability_score(pos, normal, pcd)
        accessibility_score = self.calculate_accessibility_score(normal)
        surface_quality_score = self.calculate_surface_quality_score(pos, pcd)

        # Weighted combination of scores
        total_score = (0.4 * stability_score +
                      0.3 * accessibility_score +
                      0.3 * surface_quality_score)

        return total_score

    def estimate_grasp_width(self, position, pcd):
        """Estimate appropriate grasp width at given position"""
        # Find nearby points
        points = np.asarray(pcd.points)
        distances = distance.cdist([position], points)[0]

        # Consider points within a small radius
        radius = 0.02  # 2cm radius
        nearby_points = points[distances < radius]

        if len(nearby_points) == 0:
            return self.min_grasp_width

        # Estimate object thickness at this location
        # Simple approximation: distance to nearest opposite surface
        object_center = np.mean(points, axis=0)
        direction_to_center = object_center - position
        direction_to_center = direction_to_center / np.linalg.norm(direction_to_center)

        # Project nearby points along the direction to center
        projections = np.dot(nearby_points - position, direction_to_center)
        thickness = 2 * np.std(projections)  # Rough estimate

        return max(self.min_grasp_width, min(thickness, self.max_grasp_width))

    def calculate_stability_score(self, position, normal, pcd):
        """Calculate stability score for grasp"""
        # Stability depends on contact surface area and normal alignment
        points = np.asarray(pcd.points)

        # Find points in contact area
        contact_radius = 0.01  # 1cm contact radius
        distances = distance.cdist([position], points)[0]
        contact_points = points[distances < contact_radius]

        if len(contact_points) == 0:
            return 0.0

        # Score based on contact area and normal alignment
        contact_area = len(contact_points) * 0.0001  # Approximate area
        normal_alignment = max(0, normal[2])  # Prefer upward normals

        stability = min(1.0, contact_area * 10) * normal_alignment
        return stability

    def calculate_accessibility_score(self, normal):
        """Calculate how accessible the grasp is"""
        # Prefer grasps that approach from above or sides
        # Penalize grasps that require approaching from below
        accessibility = max(0, normal[2])  # Higher for upward-facing surfaces
        return accessibility

    def calculate_surface_quality_score(self, position, pcd):
        """Calculate surface quality for grasping"""
        points = np.asarray(pcd.points)

        # Check local surface flatness
        neighborhood_radius = 0.02
        distances = distance.cdist([position], points)[0]
        neighborhood_points = points[distances < neighborhood_radius]

        if len(neighborhood_points) < 3:
            return 0.0

        # Fit plane to neighborhood points
        centroid = np.mean(neighborhood_points, axis=0)
        centered_points = neighborhood_points - centroid
        cov_matrix = np.cov(centered_points.T)

        # Get eigenvalues (smaller eigenvalue indicates flatter surface)
        eigenvals = np.linalg.eigvals(cov_matrix)
        min_eigenval = np.min(eigenvals)

        # Normalize to [0, 1] range
        flatness_score = min(1.0, 0.1 / (min_eigenval + 0.001))

        return flatness_score

    def create_grasp_pose(self, grasp_candidate, object_pose):
        """Create full grasp pose from candidate"""
        position = grasp_candidate['position']
        normal = grasp_candidate['normal']

        # Create grasp frame
        # Z-axis: approach direction (opposite to surface normal)
        approach_dir = -normal
        approach_dir = approach_dir / np.linalg.norm(approach_dir)

        # X-axis: perpendicular to approach, aligned with object
        x_axis = np.cross(approach_dir, [0, 0, 1])
        if np.linalg.norm(x_axis) < 0.1:  # If normal is vertical
            x_axis = np.array([1, 0, 0])  # Use arbitrary horizontal
        x_axis = x_axis / np.linalg.norm(x_axis)

        # Y-axis: complete the coordinate system
        y_axis = np.cross(approach_dir, x_axis)
        y_axis = y_axis / np.linalg.norm(y_axis)

        # Create rotation matrix
        rotation_matrix = np.column_stack([x_axis, y_axis, approach_dir])

        # Convert to quaternion
        r = R.from_matrix(rotation_matrix)
        quat = r.as_quat()

        # Create Pose message
        grasp_pose = Pose()
        grasp_pose.position.x = float(position[0])
        grasp_pose.position.y = float(position[1])
        grasp_pose.position.z = float(position[2])

        grasp_pose.orientation.x = quat[0]
        grasp_pose.orientation.y = quat[1]
        grasp_pose.orientation.z = quat[2]
        grasp_pose.orientation.w = quat[3]

        return grasp_pose

class VisionGuidedManipulator:
    def __init__(self, robot_interface):
        self.robot = robot_interface
        self.grasp_planner = GraspPlanner()
        self.transform_manager = TransformManager()  # Handles coordinate transformations

    def execute_vision_guided_grasp(self, object_pose, object_mesh=None):
        """Execute vision-guided grasp of object"""
        try:
            # Transform object pose from camera frame to robot base frame
            robot_base_pose = self.transform_manager.transform_pose(
                object_pose, 'camera_rgb_optical_frame', 'base_link'
            )

            # Plan grasp if mesh is available
            if object_mesh is not None:
                grasp_pose, score = self.grasp_planner.plan_grasp(object_mesh, robot_base_pose)

                if grasp_pose is None:
                    self.get_logger().warn('Could not plan valid grasp, using default approach')
                    grasp_pose = self.create_default_grasp(robot_base_pose)
            else:
                # Create default grasp pose
                grasp_pose = self.create_default_grasp(robot_base_pose)

            # Execute grasp sequence
            success = self.execute_grasp_sequence(grasp_pose)

            return success

        except Exception as e:
            self.get_logger().error(f'Error in vision-guided grasp: {e}')
            return False

    def create_default_grasp(self, object_pose):
        """Create default grasp pose above object"""
        grasp_pose = Pose()

        # Position: above the object
        grasp_pose.position.x = object_pose.position.x
        grasp_pose.position.y = object_pose.position.y
        grasp_pose.position.z = object_pose.position.z + 0.15  # 15cm above

        # Orientation: gripper facing down
        grasp_pose.orientation.x = 0.0
        grasp_pose.orientation.y = 0.707  # 90-degree rotation around Y
        grasp_pose.orientation.z = 0.0
        grasp_pose.orientation.w = 0.707

        return grasp_pose

    def execute_grasp_sequence(self, grasp_pose):
        """Execute complete grasp sequence"""
        try:
            # 1. Move to approach position (above grasp point)
            approach_pose = self.offset_pose(grasp_pose, dz=0.1)  # 10cm above grasp
            if not self.robot.move_to_pose(approach_pose):
                return False

            # 2. Move down to grasp position
            if not self.robot.move_to_pose(grasp_pose):
                return False

            # 3. Close gripper
            if not self.robot.close_gripper():
                return False

            # 4. Lift object
            lift_pose = self.offset_pose(grasp_pose, dz=0.1)  # Lift 10cm
            if not self.robot.move_to_pose(lift_pose):
                return False

            self.get_logger().info('Successfully grasped object')
            return True

        except Exception as e:
            self.get_logger().error(f'Grasp sequence failed: {e}')
            # Emergency open gripper
            self.robot.open_gripper()
            return False

    def offset_pose(self, pose, dx=0, dy=0, dz=0):
        """Offset a pose by given amounts"""
        new_pose = Pose()
        new_pose.position.x = pose.position.x + dx
        new_pose.position.y = pose.position.y + dy
        new_pose.position.z = pose.position.z + dz
        new_pose.orientation = pose.orientation  # Keep same orientation
        return new_pose
```

### Visual Servoing for Precise Manipulation

```python
import cv2
import numpy as np
from geometry_msgs.msg import Twist
from std_msgs.msg import Float64
from scipy.spatial.transform import Rotation as R

class VisualServoController:
    def __init__(self, robot_interface):
        self.robot = robot_interface
        self.kp_pos = 0.5  # Proportional gain for position
        self.kp_ang = 0.8  # Proportional gain for orientation
        self.max_lin_vel = 0.1  # Max linear velocity (m/s)
        self.max_ang_vel = 0.5  # Max angular velocity (rad/s)

        # Desired feature positions in image (pixels)
        self.desired_features = {}  # Will be set based on target object

        # Feature tracking
        self.feature_tracker = cv2.ORB_create()
        self.previous_features = None

        # Control state
        self.in_control = False
        self.error_history = []

    def start_visual_servoing(self, target_image_region):
        """Start visual servoing to align with target region"""
        self.desired_features = self.extract_features(target_image_region)
        self.in_control = True

        while self.in_control:
            # Get current camera image
            current_image = self.robot.get_camera_image()

            # Track features
            current_features = self.extract_features(current_image)

            if self.previous_features is not None and current_features is not None:
                # Calculate image Jacobian and error
                velocity_cmd = self.calculate_servo_velocity(
                    self.previous_features, current_features
                )

                # Execute command
                self.robot.execute_velocity_command(velocity_cmd)

                # Check termination condition
                error_magnitude = np.linalg.norm(velocity_cmd.linear) + np.linalg.norm(velocity_cmd.angular)
                if error_magnitude < 0.01:  # Threshold for convergence
                    self.in_control = False
                    break

            self.previous_features = current_features

            # Rate limiting
            self.robot.rate.sleep()

    def extract_features(self, image):
        """Extract visual features from image"""
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        keypoints = self.feature_tracker.detect(gray)

        if keypoints:
            # Convert keypoints to feature vectors
            features = np.array([kp.pt for kp in keypoints])
            return features
        else:
            return None

    def calculate_servo_velocity(self, prev_features, curr_features):
        """Calculate velocity command based on feature displacement"""
        # Compute optical flow to estimate motion
        if len(prev_features) > 0 and len(curr_features) > 0:
            # Calculate feature displacement
            displacements = curr_features - prev_features

            # Average displacement for overall motion estimate
            avg_displacement = np.mean(displacements, axis=0)

            # Convert pixel displacement to velocity command
            # This is a simplified approach - real implementation would use image Jacobian
            vel_cmd = Twist()

            # Scale pixel displacement to linear velocity
            vel_cmd.linear.x = self.kp_pos * (avg_displacement[0] / 640)  # Normalize by image width
            vel_cmd.linear.y = self.kp_pos * (avg_displacement[1] / 480)  # Normalize by image height
            vel_cmd.linear.z = 0.0  # No vertical motion in this example

            # Limit velocities
            vel_cmd.linear.x = np.clip(vel_cmd.linear.x, -self.max_lin_vel, self.max_lin_vel)
            vel_cmd.linear.y = np.clip(vel_cmd.linear.y, -self.max_lin_vel, self.max_lin_vel)

            # For angular velocity, use rotation estimation
            rotation_estimate = self.estimate_rotation(prev_features, curr_features)
            vel_cmd.angular.z = self.kp_ang * rotation_estimate
            vel_cmd.angular.z = np.clip(vel_cmd.angular.z, -self.max_ang_vel, self.max_ang_vel)

            # Other angular components
            vel_cmd.angular.x = 0.0
            vel_cmd.angular.y = 0.0

            return vel_cmd
        else:
            return Twist()  # Zero velocity if no features

    def estimate_rotation(self, prev_features, curr_features):
        """Estimate rotation from feature correspondences"""
        if len(prev_features) < 2 or len(curr_features) < 2:
            return 0.0

        # Simple rotation estimation using feature displacement patterns
        # In reality, you'd use more sophisticated methods like RANSAC
        displacements = curr_features - prev_features

        # Estimate rotation from the pattern of displacements
        # This is a simplified approach
        mean_disp = np.mean(displacements, axis=0)
        rotation_estimate = np.arctan2(mean_disp[1], mean_disp[0])

        return rotation_estimate

    def position_based_servo(self, target_pose, current_pose, camera_info):
        """Position-based visual servoing"""
        # Calculate pose error
        pos_error = np.array([
            target_pose.position.x - current_pose.position.x,
            target_pose.position.y - current_pose.position.y,
            target_pose.position.z - current_pose.position.z
        ])

        # Calculate orientation error (using quaternion difference)
        target_rot = R.from_quat([
            target_pose.orientation.x,
            target_pose.orientation.y,
            target_pose.orientation.z,
            target_pose.orientation.w
        ])

        current_rot = R.from_quat([
            current_pose.orientation.x,
            current_pose.orientation.y,
            current_pose.orientation.z,
            current_pose.orientation.w
        ])

        # Rotation error as angle-axis representation
        rot_error = (target_rot.inv() * current_rot).as_rotvec()

        # Create velocity command
        vel_cmd = Twist()
        vel_cmd.linear.x = self.kp_pos * pos_error[0]
        vel_cmd.linear.y = self.kp_pos * pos_error[1]
        vel_cmd.linear.z = self.kp_pos * pos_error[2]

        vel_cmd.angular.x = self.kp_ang * rot_error[0]
        vel_cmd.angular.y = self.kp_ang * rot_error[1]
        vel_cmd.angular.z = self.kp_ang * rot_error[2]

        # Apply limits
        vel_cmd.linear.x = np.clip(vel_cmd.linear.x, -self.max_lin_vel, self.max_lin_vel)
        vel_cmd.linear.y = np.clip(vel_cmd.linear.y, -self.max_lin_vel, self.max_lin_vel)
        vel_cmd.linear.z = np.clip(vel_cmd.linear.z, -self.max_lin_vel, self.max_lin_vel)

        vel_cmd.angular.x = np.clip(vel_cmd.angular.x, -self.max_ang_vel, self.max_ang_vel)
        vel_cmd.angular.y = np.clip(vel_cmd.angular.y, -self.max_ang_vel, self.max_ang_vel)
        vel_cmd.angular.z = np.clip(vel_cmd.angular.z, -self.max_ang_vel, self.max_ang_vel)

        return vel_cmd

    def stop_servoing(self):
        """Stop visual servoing"""
        self.in_control = False
        # Send zero velocity command to stop robot
        zero_vel = Twist()
        self.robot.execute_velocity_command(zero_vel)

class TransformManager:
    """Manages coordinate transformations between frames"""
    def __init__(self):
        self.transforms = {}  # Cache of transforms

    def transform_pose(self, pose, from_frame, to_frame):
        """Transform pose from one frame to another"""
        # In a real implementation, this would use TF2
        # For this example, we'll simulate the transformation

        # Get transform from from_frame to to_frame
        transform = self.get_cached_transform(from_frame, to_frame)

        if transform is None:
            # Calculate transform (in real system, use TF2 lookup)
            transform = self.calculate_transform(from_frame, to_frame)
            self.transforms[(from_frame, to_frame)] = transform

        # Apply transformation to pose
        transformed_pose = self.apply_transform(pose, transform)
        return transformed_pose

    def get_cached_transform(self, from_frame, to_frame):
        """Get cached transform if available"""
        key = (from_frame, to_frame)
        return self.transforms.get(key)

    def calculate_transform(self, from_frame, to_frame):
        """Calculate transform between frames (mock implementation)"""
        # In real system, use TF2 to get transform
        # This is a mock implementation
        return np.eye(4)  # Identity transform

    def apply_transform(self, pose, transform):
        """Apply transformation to pose"""
        # Convert pose to homogeneous coordinates
        pose_vec = np.array([
            pose.position.x,
            pose.position.y,
            pose.position.z,
            1.0
        ])

        # Transform position
        transformed_pos = transform @ pose_vec

        # For simplicity, we'll assume orientation remains the same
        # In reality, you'd also transform the orientation
        transformed_pose = Pose()
        transformed_pose.position.x = transformed_pos[0]
        transformed_pose.position.y = transformed_pos[1]
        transformed_pose.position.z = transformed_pos[2]
        transformed_pose.orientation = pose.orientation  # Keep original orientation

        return transformed_pose
```

## Hands-on

### Exercise 1: Implement Vision-Based Object Detection

Create a complete vision-based object detection and manipulation system:

```python
#!/usr/bin/env python3
# Exercise: Vision-Based Object Detection and Manipulation
import rclpy
from rclpy.node import Node
import cv2
import numpy as np
from sensor_msgs.msg import Image
from geometry_msgs.msg import Pose, Point
from std_msgs.msg import String
from cv_bridge import CvBridge
import math

class VisionDetectionExercise(Node):
    def __init__(self):
        super().__init__('vision_detection_exercise')

        # Initialize components
        self.bridge = CvBridge()

        # Publishers
        self.object_info_pub = self.create_publisher(String, 'detected_object_info', 10)
        self.target_pose_pub = self.create_publisher(Pose, 'manipulation_target', 10)

        # Subscribers
        self.image_sub = self.create_subscription(
            Image, '/camera/rgb/image_raw', self.image_callback, 10
        )

        # Object detection parameters
        self.target_color_lower = np.array([20, 100, 100])  # HSV yellow lower
        self.target_color_upper = np.array([30, 255, 255])  # HSV yellow upper
        self.min_object_area = 500  # pixels

        # State
        self.latest_image = None
        self.object_detected = False
        self.object_pose = None

        self.get_logger().info('Vision Detection Exercise Node Ready')

    def image_callback(self, msg):
        """Process incoming camera image"""
        try:
            # Convert ROS Image to OpenCV
            cv_image = self.bridge.imgmsg_to_cv2(msg, desired_encoding='bgr8')
            self.latest_image = cv_image.copy()

            # Process image for object detection
            detected, pose = self.detect_target_object(cv_image)

            if detected:
                self.object_detected = True
                self.object_pose = pose

                # Publish object information
                obj_info = {
                    'detected': True,
                    'pixel_coordinates': [int(pose.position.x), int(pose.position.y)],
                    'confidence': 0.9  # Fixed for demo
                }

                info_msg = String()
                info_msg.data = str(obj_info)
                self.object_info_pub.publish(info_msg)

                # Publish target pose for manipulation
                self.target_pose_pub.publish(pose)

                self.get_logger().info(f'Target object detected at ({pose.position.x}, {pose.position.y})')

                # Visualize detection
                self.visualize_detection(cv_image, pose)
            else:
                self.object_detected = False
                self.get_logger().info('No target object detected')

                # Publish empty pose
                empty_pose = Pose()
                self.target_pose_pub.publish(empty_pose)

                # Visualize (show original image)
                cv2.imshow('Vision Detection', cv_image)
                cv2.waitKey(1)

        except Exception as e:
            self.get_logger().error(f'Error processing image: {e}')

    def detect_target_object(self, image):
        """Detect target object in image using color-based segmentation"""
        # Convert BGR to HSV
        hsv = cv2.cvtColor(image, cv2.COLOR_BGR2HSV)

        # Create mask for target color
        mask = cv2.inRange(hsv, self.target_color_lower, self.target_color_upper)

        # Apply morphological operations to clean up mask
        kernel = np.ones((5, 5), np.uint8)
        mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN, kernel)
        mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, kernel)

        # Find contours
        contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

        if contours:
            # Find largest contour (assuming it's the target object)
            largest_contour = max(contours, key=cv2.contourArea)

            # Check if contour area is large enough
            area = cv2.contourArea(largest_contour)
            if area >= self.min_object_area:
                # Calculate centroid of the contour
                moments = cv2.moments(largest_contour)
                if moments['m00'] != 0:
                    cx = int(moments['m10'] / moments['m00'])
                    cy = int(moments['m01'] / moments['m00'])

                    # Create pose with pixel coordinates
                    pose = Pose()
                    pose.position.x = float(cx)
                    pose.position.y = float(cy)
                    pose.position.z = 0.0  # Depth would come from depth image

                    return True, pose

        return False, Pose()

    def visualize_detection(self, image, pose):
        """Visualize detection results"""
        # Draw circle at detected position
        center = (int(pose.position.x), int(pose.position.y))
        cv2.circle(image, center, 20, (0, 255, 0), 2)
        cv2.circle(image, center, 5, (0, 0, 255), -1)

        # Add label
        cv2.putText(image, 'TARGET', (center[0] + 25, center[1]),
                   cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 0), 2)

        # Show image
        cv2.imshow('Vision Detection', image)
        cv2.waitKey(1)

def run_vision_detection_exercise():
    """Run the vision detection exercise"""
    print("="*60)
    print("EXERCISE 1: Vision-Based Object Detection")
    print("="*60)
    print("This exercise demonstrates:")
    print("- Color-based object detection in camera images")
    print("- Converting image coordinates to ROS Pose messages")
    print("- Publishing detection results to ROS topics")
    print("- Visualizing detection results in real-time")
    print()
    print("The system will detect objects based on color:")
    print("- Target color: Yellow (HSV range: 20-30, 100-255, 100-255)")
    print("- Minimum object area: 500 pixels")
    print()
    print("To test, run:")
    print("$ ros2 run your_package vision_detection_exercise")
    print()

def main(args=None):
    rclpy.init(args=args)

    node = VisionDetectionExercise()

    try:
        print("Vision Detection Exercise is running. Press Ctrl+C to stop.")
        rclpy.spin(node)
    except KeyboardInterrupt:
        node.get_logger().info('Shutting down...')
    finally:
        cv2.destroyAllWindows()
        node.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

### Exercise 2: Vision-Guided Grasp Planning

Implement a complete vision-guided grasp planning system:

```python
#!/usr/bin/env python3
# Exercise: Vision-Guided Grasp Planning
import numpy as np
import cv2
from geometry_msgs.msg import Pose, Point
import math

class VisionGuidedGraspPlanner:
    def __init__(self):
        self.min_grasp_width = 0.02  # meters
        self.max_grasp_width = 0.10  # meters
        self.approach_distance = 0.15  # meters
        self.gripper_width = 0.08  # meters

        # Grasp scoring weights
        self.weights = {
            'stability': 0.4,
            'accessibility': 0.3,
            'surface_quality': 0.3
        }

    def plan_grasp_from_image(self, image, object_mask):
        """Plan grasp based on image and object segmentation"""
        # Find object boundary
        object_boundary = self.extract_object_boundary(image, object_mask)

        # Find potential grasp points along the boundary
        grasp_candidates = self.generate_grasp_candidates(object_boundary)

        # Score each candidate
        best_candidate = None
        best_score = -1

        for candidate in grasp_candidates:
            score = self.score_grasp_candidate(candidate, object_boundary)
            if score > best_score:
                best_score = score
                best_candidate = candidate

        if best_candidate is not None:
            # Convert to full grasp pose
            grasp_pose = self.create_grasp_pose(best_candidate, image)
            return grasp_pose, best_score
        else:
            return None, 0

    def extract_object_boundary(self, image, mask):
        """Extract boundary of object from mask"""
        # Find contours
        contours, _ = cv2.findContours(
            mask.astype(np.uint8),
            cv2.RETR_EXTERNAL,
            cv2.CHAIN_APPROX_SIMPLE
        )

        if contours:
            # Use the largest contour
            largest_contour = max(contours, key=cv2.contourArea)
            return largest_contour
        else:
            return np.array([])

    def generate_grasp_candidates(self, boundary):
        """Generate potential grasp points along object boundary"""
        if len(boundary) < 3:
            return []

        candidates = []

        # Sample points along the boundary
        step_size = max(1, len(boundary) // 20)  # Limit to 20 candidates

        for i in range(0, len(boundary), step_size):
            point = boundary[i][0]  # Extract (x, y) coordinates
            x, y = point[0], point[1]

            # Calculate normal vector at this point
            # Use adjacent points to estimate tangent
            prev_idx = (i - 1) % len(boundary)
            next_idx = (i + 1) % len(boundary)

            prev_point = boundary[prev_idx][0]
            next_point = boundary[next_idx][0]

            # Tangent vector (from previous to next point)
            tangent = np.array([next_point[0] - prev_point[0], next_point[1] - prev_point[1]])
            tangent_norm = np.linalg.norm(tangent)

            if tangent_norm > 0:
                tangent = tangent / tangent_norm
                # Normal is perpendicular to tangent
                normal = np.array([-tangent[1], tangent[0]])

                # Ensure normal points inward (for grasp planning)
                # Calculate vector from centroid to point
                centroid = np.mean(boundary, axis=0)[0]
                to_point = np.array([x, y]) - centroid
                if np.dot(normal, to_point) > 0:
                    normal = -normal  # Flip if pointing outward

                candidate = {
                    'position': np.array([x, y]),
                    'normal': normal,
                    'tangent': tangent
                }
                candidates.append(candidate)

        return candidates

    def score_grasp_candidate(self, candidate, boundary):
        """Score a grasp candidate based on multiple criteria"""
        position = candidate['position']
        normal = candidate['normal']

        # 1. Stability score: how well the grasp would hold the object
        stability = self.calculate_stability_score(position, normal, boundary)

        # 2. Accessibility score: how accessible the grasp point is
        accessibility = self.calculate_accessibility_score(normal)

        # 3. Surface quality score: quality of the surface for gripping
        surface_quality = self.calculate_surface_quality_score(position, boundary)

        # Weighted combination
        total_score = (self.weights['stability'] * stability +
                      self.weights['accessibility'] * accessibility +
                      self.weights['surface_quality'] * surface_quality)

        return total_score

    def calculate_stability_score(self, position, normal, boundary):
        """Calculate stability of a grasp point"""
        # Check local curvature (prefer flatter regions)
        local_points = self.get_local_boundary_points(position, boundary, radius=10)

        if len(local_points) < 3:
            return 0.0

        # Calculate curvature by fitting a circle to local points
        curvature = self.estimate_curvature(local_points)

        # Lower curvature is better (flatter surface)
        stability = max(0.0, 1.0 - min(1.0, curvature * 100))

        # Also consider normal direction (prefer grasps perpendicular to gravity)
        gravity_alignment = max(0, -normal[1])  # Assuming Y is vertical
        stability *= gravity_alignment

        return stability

    def calculate_accessibility_score(self, normal):
        """Calculate how accessible the grasp is"""
        # Prefer grasps that can approach from above or sides
        # Penalize grasps that require approaching from below
        accessibility = max(0, -normal[1])  # Higher for upward normals (negative Y)
        return min(1.0, accessibility)

    def calculate_surface_quality_score(self, position, boundary):
        """Calculate surface quality for gripping"""
        # Check if the surface is relatively flat
        local_points = self.get_local_boundary_points(position, boundary, radius=15)

        if len(local_points) < 3:
            return 0.0

        # Calculate surface roughness
        distances = [np.linalg.norm(point - position) for point in local_points]
        roughness = np.std(distances) if len(distances) > 1 else 0

        # Lower roughness is better
        quality = max(0.0, 1.0 - min(1.0, roughness / 5.0))
        return quality

    def get_local_boundary_points(self, center, boundary, radius=10):
        """Get boundary points within a radius of center"""
        center_array = np.array(center)
        local_points = []

        for point in boundary:
            pt = point[0]  # Extract (x, y)
            distance = np.linalg.norm(pt - center_array)
            if distance <= radius:
                local_points.append(pt)

        return np.array(local_points)

    def estimate_curvature(self, points):
        """Estimate curvature of a curve at given points"""
        if len(points) < 3:
            return 0.0

        # Simple curvature estimation using three consecutive points
        if len(points) >= 3:
            p1 = points[0]
            p2 = points[len(points)//2]
            p3 = points[-1]

            # Calculate angles between segments
            v1 = p2 - p1
            v2 = p3 - p2

            # Angle between vectors
            cos_angle = np.dot(v1, v2) / (np.linalg.norm(v1) * np.linalg.norm(v2))
            angle = np.arccos(np.clip(cos_angle, -1, 1))

            # Curvature is inversely related to angle
            return 1.0 - angle / np.pi  # Normalize to [0, 1]

        return 0.0

    def create_grasp_pose(self, candidate, image):
        """Create full grasp pose from candidate"""
        position = candidate['position']
        normal = candidate['normal']

        # Create grasp frame
        # Z-axis: approach direction (opposite to surface normal)
        approach_dir = -normal
        approach_dir = approach_dir / np.linalg.norm(approach_dir)

        # X-axis: perpendicular to approach
        x_axis = np.array([-approach_dir[1], approach_dir[0]])  # Perpendicular in 2D
        x_axis = x_axis / np.linalg.norm(x_axis)

        # For 2D case, we'll create a 3D pose assuming the object is on a plane
        grasp_pose = Pose()
        grasp_pose.position.x = float(position[0])
        grasp_pose.position.y = float(position[1])
        grasp_pose.position.z = 0.1  # Above the surface

        # Simple orientation for 2D case
        # Convert 2D approach direction to 3D quaternion
        # For now, keep gripper horizontal (parallel to surface)
        grasp_pose.orientation.x = 0.0
        grasp_pose.orientation.y = 0.0
        grasp_pose.orientation.z = float(-np.arctan2(normal[1], normal[0]))  # Rotate to align with normal
        grasp_pose.orientation.w = 1.0  # Default quaternion scalar

        return grasp_pose

def run_grasp_planning_exercise():
    """Run the vision-guided grasp planning exercise"""
    print("="*60)
    print("EXERCISE 2: Vision-Guided Grasp Planning")
    print("="*60)
    print("This exercise demonstrates:")
    print("- Extracting object boundaries from segmentation masks")
    print("- Generating potential grasp points along object edges")
    print("- Scoring grasp candidates based on stability and accessibility")
    print("- Creating grasp poses from visual information")
    print()
    print("Scoring criteria:")
    print("- Stability: How securely the object can be grasped")
    print("- Accessibility: How easily the grasp point can be approached")
    print("- Surface quality: Quality of the surface for gripping")
    print()

    # Simulate with a mock image and mask
    planner = VisionGuidedGraspPlanner()

    # Create a mock image and circular object mask for demonstration
    image = np.zeros((480, 640, 3), dtype=np.uint8)
    mask = np.zeros((480, 640), dtype=np.uint8)

    # Draw a circle as the object
    center = (320, 240)
    radius = 50
    cv2.circle(mask, center, radius, 255, -1)
    cv2.circle(image, center, radius, (0, 255, 0), 2)

    print(f"Created mock object: circle at {center}, radius {radius}")

    # Plan grasp
    grasp_pose, score = planner.plan_grasp_from_image(image, mask)

    if grasp_pose is not None:
        print(f"Best grasp found with score: {score:.3f}")
        print(f"Grasp position: ({grasp_pose.position.x:.1f}, {grasp_pose.position.y:.1f})")
        print(f"Grasp orientation: z={grasp_pose.orientation.z:.3f}")
    else:
        print("No suitable grasp found")

    # Show the image with results
    cv2.circle(image, center, 5, (0, 0, 255), -1)  # Mark center
    if grasp_pose is not None:
        grasp_point = (int(grasp_pose.position.x), int(grasp_pose.position.y))
        cv2.circle(image, grasp_point, 8, (255, 0, 0), 2)  # Mark grasp point

    cv2.imshow('Grasp Planning Result', image)
    print("Press any key to close the visualization window...")
    cv2.waitKey(0)
    cv2.destroyAllWindows()

if __name__ == '__main__':
    run_grasp_planning_exercise()
```

## Summary

Vision-guided manipulation enables robots to interact with objects in unstructured environments using real-time visual feedback. By combining computer vision techniques with robotic control, robots can achieve precise, adaptive, and intelligent manipulation behaviors.

Key takeaways from this chapter:
- Object detection and pose estimation provide crucial spatial information
- Grasp planning algorithms determine optimal manipulation strategies
- Visual servoing enables real-time adjustment of robot motions
- Coordinate transformation and calibration ensure accurate spatial reasoning
- Integration of vision and manipulation requires careful timing and synchronization

These capabilities form the visual-motor coordination layer of the vision-language-action system, enabling robots to perceive objects and interact with them in a controlled and intelligent manner.