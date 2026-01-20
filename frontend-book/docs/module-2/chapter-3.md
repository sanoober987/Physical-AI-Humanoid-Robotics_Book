---
sidebar_position: 5
title: Chapter 5 - Unity for Human-Robot Interaction
description: "Learn to use Unity for creating immersive human-robot interaction experiences with VR/AR and advanced visualization"
---

# Chapter 5: Unity for Human-Robot Interaction

## Overview

Unity has emerged as a leading platform for creating immersive human-robot interaction experiences, offering powerful visualization capabilities, physics simulation, and support for VR/AR applications. This chapter explores how Unity can be integrated with robotics systems to create advanced teleoperation interfaces, training environments, and interactive visualization tools.

Unity's real-time rendering capabilities, combined with its extensive ecosystem of assets and tools, make it ideal for creating compelling user interfaces that bridge the gap between human operators and robotic systems. The platform supports multiple interaction paradigms, from traditional desktop interfaces to immersive VR/AR experiences that allow operators to feel present in the robot's environment.

We'll cover the fundamentals of Unity integration with robotics, including ROS bridges, physics simulation, and creating interactive environments that enhance human-robot collaboration. The chapter includes practical examples of implementing Unity-ROS integration and creating immersive interfaces.

## Concepts

### Unity Robotics Integration

Unity provides several mechanisms for integrating with robotics systems:

- **ROS TCP Connector**: Network bridge between Unity and ROS/ROS 2 systems
- **Robotics Visualization**: High-fidelity rendering of robots and environments
- **Physics Simulation**: Realistic physics for interaction and training
- **VR/AR Support**: Immersive interfaces for teleoperation and monitoring
- **Multi-platform Deployment**: Build applications for various devices and platforms

### Human-Robot Interaction Paradigms

Unity enables various interaction models between humans and robots:

- **Teleoperation**: Remote control of robots with immersive feedback
- **Supervisory Control**: High-level command and monitoring interfaces
- **Collaborative Workspaces**: Shared virtual environments for human-robot teams
- **Training Simulations**: Safe environments for learning robot operation
- **Visualization Tools**: Real-time monitoring and analysis interfaces

### Unity-ROS Bridge Architecture

The integration between Unity and ROS systems involves several key components:

- **Message Serialization**: Converting ROS messages to Unity data structures
- **Network Communication**: Reliable transmission of data between systems
- **Synchronization**: Maintaining temporal consistency between simulation and reality
- **Transform Management**: Converting between Unity and ROS coordinate systems
- **Threading**: Handling real-time communication without blocking Unity's main thread

### Advanced Visualization Techniques

Unity offers sophisticated visualization capabilities for robotics:

- **Real-time Rendering**: High-quality graphics for robot and environment visualization
- **Post-processing Effects**: Enhancing visual quality and providing augmented information
- **Particle Systems**: Visualizing sensor data, trajectories, and other information
- **Animation Systems**: Representing robot motion and status clearly
- **UI Systems**: Interactive controls and information displays

## Examples

### Unity ROS TCP Connector Setup

```csharp
// RosConnector.cs
using UnityEngine;
using System.Collections;
using System.Net.Sockets;
using System.Text;
using Newtonsoft.Json;

public class RosConnector : MonoBehaviour
{
    [Header("ROS Connection")]
    public string rosIpAddress = "127.0.0.1";
    public int rosPort = 9090;
    public bool connectOnStart = true;

    private TcpClient tcpClient;
    private NetworkStream stream;
    private bool isConnected = false;

    void Start()
    {
        if (connectOnStart)
        {
            ConnectToRos();
        }
    }

    public void ConnectToRos()
    {
        try
        {
            tcpClient = new TcpClient(rosIpAddress, rosPort);
            stream = tcpClient.GetStream();
            isConnected = true;

            Debug.Log($"Connected to ROS bridge at {rosIpAddress}:{rosPort}");

            // Start listening for messages
            StartCoroutine(ListenForMessages());
        }
        catch (System.Exception e)
        {
            Debug.LogError($"Failed to connect to ROS: {e.Message}");
        }
    }

    IEnumerator ListenForMessages()
    {
        byte[] buffer = new byte[1024];

        while (isConnected)
        {
            if (stream.DataAvailable)
            {
                int bytesRead = stream.Read(buffer, 0, buffer.Length);
                string message = Encoding.UTF8.GetString(buffer, 0, bytesRead);

                // Parse and handle ROS message
                HandleRosMessage(message);
            }

            yield return new WaitForSeconds(0.01f); // Small delay to prevent blocking
        }
    }

    void HandleRosMessage(string jsonString)
    {
        try
        {
            // Parse JSON message
            var messageObj = JsonConvert.DeserializeObject<dynamic>(jsonString);

            // Extract message type and topic
            string messageType = messageObj.op;
            string topic = messageObj.topic;

            // Handle different message types
            switch (messageType)
            {
                case "publish":
                    ProcessPublishMessage(topic, messageObj.msg);
                    break;
                case "service_response":
                    ProcessServiceResponse(messageObj.id, messageObj.values);
                    break;
                default:
                    Debug.Log($"Received message of type: {messageType}");
                    break;
            }
        }
        catch (System.Exception e)
        {
            Debug.LogError($"Error parsing ROS message: {e.Message}");
        }
    }

    void ProcessPublishMessage(string topic, dynamic message)
    {
        // Process messages based on topic
        if (topic.Contains("joint_states"))
        {
            ProcessJointStatesMessage(message);
        }
        else if (topic.Contains("laser_scan"))
        {
            ProcessLaserScanMessage(message);
        }
        else if (topic.Contains("image"))
        {
            ProcessImageMessage(message);
        }
        else
        {
            Debug.Log($"Unhandled topic: {topic}");
        }
    }

    void ProcessJointStatesMessage(dynamic msg)
    {
        // Update robot joints in Unity
        var jointNames = msg.name.ToObject<string[]>();
        var jointPositions = msg.position.ToObject<float[]>();

        for (int i = 0; i < jointNames.Length && i < jointPositions.Length; i++)
        {
            UpdateJoint(jointNames[i], jointPositions[i]);
        }
    }

    void UpdateJoint(string jointName, float position)
    {
        // Find the joint GameObject in the scene
        GameObject jointObject = GameObject.Find(jointName);
        if (jointObject != null)
        {
            // Update joint rotation based on position
            // This is a simplified example - in practice, you'd have a more sophisticated joint system
            jointObject.transform.localRotation = Quaternion.Euler(0, position * Mathf.Rad2Deg, 0);
        }
    }

    public void SendCommand(string topic, string messageType, object messageData)
    {
        if (!isConnected) return;

        var command = new
        {
            op = "publish",
            topic = topic,
            msg = messageData
        };

        string jsonCommand = JsonConvert.SerializeObject(command);
        byte[] commandBytes = Encoding.UTF8.GetBytes(jsonCommand + "\n");

        try
        {
            stream.Write(commandBytes, 0, commandBytes.Length);
        }
        catch (System.Exception e)
        {
            Debug.LogError($"Error sending command: {e.Message}");
        }
    }

    void OnDestroy()
    {
        DisconnectFromRos();
    }

    public void DisconnectFromRos()
    {
        isConnected = false;

        if (tcpClient != null)
        {
            tcpClient.Close();
        }
    }
}
```

### Robot Visualization Manager

```csharp
// RobotVisualization.cs
using UnityEngine;
using System.Collections.Generic;

public class RobotVisualization : MonoBehaviour
{
    [Header("Robot Configuration")]
    public GameObject robotPrefab;
    public Transform robotRoot;
    public List<JointInfo> jointInfos = new List<JointInfo>();

    [Header("Visualization Settings")]
    public float simulationSpeed = 1.0f;
    public bool showTrajectories = true;
    public bool showSensorRanges = true;

    private Dictionary<string, Transform> jointMap = new Dictionary<string, Transform>();
    private List<Vector3> trajectoryPoints = new List<Vector3>();

    [System.Serializable]
    public class JointInfo
    {
        public string jointName;
        public Transform jointTransform;
        public JointType jointType;
        public float minAngle = -180f;
        public float maxAngle = 180f;
        public float jointAxis = 1f; // 1 for positive rotation, -1 for negative
    }

    public enum JointType
    {
        Revolute,
        Prismatic,
        Fixed
    }

    void Start()
    {
        InitializeRobot();
    }

    void InitializeRobot()
    {
        // Create robot instance
        GameObject robotInstance = Instantiate(robotPrefab, robotRoot);

        // Build joint map for quick lookup
        foreach (JointInfo jointInfo in jointInfos)
        {
            if (jointInfo.jointTransform != null)
            {
                jointMap[jointInfo.jointName] = jointInfo.jointTransform;
            }
        }
    }

    public void UpdateJointPosition(string jointName, float position)
    {
        if (jointMap.ContainsKey(jointName))
        {
            JointInfo jointInfo = GetJointInfo(jointName);
            Transform jointTransform = jointMap[jointName];

            switch (jointInfo.jointType)
            {
                case JointType.Revolute:
                    // Apply rotation based on joint limits and direction
                    float clampedPosition = Mathf.Clamp(position, jointInfo.minAngle, jointInfo.maxAngle);
                    Vector3 rotation = jointTransform.localEulerAngles;

                    // Apply rotation based on joint axis (X, Y, or Z)
                    if (Mathf.Approximately(Vector3.forward.x, 1))
                        rotation.x = clampedPosition * jointInfo.jointAxis;
                    else if (Mathf.Approximately(Vector3.forward.y, 1))
                        rotation.y = clampedPosition * jointInfo.jointAxis;
                    else if (Mathf.Approximately(Vector3.forward.z, 1))
                        rotation.z = clampedPosition * jointInfo.jointAxis;

                    jointTransform.localEulerAngles = rotation;
                    break;

                case JointType.Prismatic:
                    // Apply linear translation
                    Vector3 translation = jointTransform.localPosition;
                    translation += jointTransform.forward * position * jointInfo.jointAxis;
                    jointTransform.localPosition = translation;
                    break;

                case JointType.Fixed:
                    // Fixed joints don't move
                    break;
            }
        }
    }

    JointInfo GetJointInfo(string jointName)
    {
        return jointInfos.Find(j => j.jointName == jointName);
    }

    public void AddTrajectoryPoint(Vector3 position)
    {
        trajectoryPoints.Add(position);

        // Limit trajectory length
        if (trajectoryPoints.Count > 1000)
        {
            trajectoryPoints.RemoveAt(0);
        }

        if (showTrajectories)
        {
            DrawTrajectory();
        }
    }

    void DrawTrajectory()
    {
        if (trajectoryPoints.Count < 2) return;

        // Create or update trajectory line renderer
        LineRenderer lineRenderer = GetComponent<LineRenderer>();
        if (lineRenderer == null)
        {
            lineRenderer = gameObject.AddComponent<LineRenderer>();
            lineRenderer.material = new Material(Shader.Find("Sprites/Default"));
            lineRenderer.color = Color.yellow;
            lineRenderer.widthMultiplier = 0.05f;
        }

        lineRenderer.positionCount = trajectoryPoints.Count;
        lineRenderer.SetPositions(trajectoryPoints.ToArray());
    }

    void Update()
    {
        // Update visualization effects
        UpdateSensorVisualizations();
    }

    void UpdateSensorVisualizations()
    {
        if (showSensorRanges)
        {
            // Visualize sensor ranges (LiDAR, cameras, etc.)
            VisualizeLidarRange();
            VisualizeCameraFOV();
        }
    }

    void VisualizeLidarRange()
    {
        // Example: Draw LiDAR range visualization
        // This would typically be triggered by sensor data from ROS
        // For now, we'll draw a simple example
        Vector3 lidarOrigin = transform.position + Vector3.up * 0.5f;

        // Draw a simple sector representing LiDAR FOV
        int numRays = 36; // 10-degree increments
        float fovAngle = 180f; // 180-degree LiDAR
        float maxRange = 10f;

        for (int i = 0; i < numRays; i++)
        {
            float angle = (i * fovAngle / numRays) - (fovAngle / 2);
            Vector3 direction = Quaternion.Euler(0, angle, 0) * transform.forward;
            Vector3 endPos = lidarOrigin + direction * maxRange;

            Debug.DrawRay(lidarOrigin, direction * maxRange, Color.red);
        }
    }

    void VisualizeCameraFOV()
    {
        // Example: Visualize camera field of view
        // This would be based on camera info from ROS
        Vector3 cameraOrigin = transform.position + Vector3.up * 1f;
        float fov = 60f; // 60-degree horizontal FOV
        float aspectRatio = 16f / 9f; // 16:9 aspect ratio
        float distance = 5f; // Visualize to 5m

        // Calculate FOV boundaries
        float halfHFov = fov / 2f;
        float halfVFov = Mathf.Atan(Mathf.Tan(halfHFov * Mathf.Deg2Rad) / aspectRatio) * Mathf.Rad2Deg;

        // Draw FOV pyramid
        Vector3 topLeft = cameraOrigin +
            Quaternion.Euler(-halfVFov, -halfHFov, 0) * transform.forward * distance;
        Vector3 topRight = cameraOrigin +
            Quaternion.Euler(-halfVFov, halfHFov, 0) * transform.forward * distance;
        Vector3 bottomLeft = cameraOrigin +
            Quaternion.Euler(halfVFov, -halfHFov, 0) * transform.forward * distance;
        Vector3 bottomRight = cameraOrigin +
            Quaternion.Euler(halfVFov, halfHFov, 0) * transform.forward * distance;

        // Draw pyramid edges
        Debug.DrawLine(cameraOrigin, topLeft, Color.blue);
        Debug.DrawLine(cameraOrigin, topRight, Color.blue);
        Debug.DrawLine(cameraOrigin, bottomLeft, Color.blue);
        Debug.DrawLine(cameraOrigin, bottomRight, Color.blue);

        // Draw base of pyramid
        Debug.DrawLine(topLeft, topRight, Color.blue);
        Debug.DrawLine(topRight, bottomRight, Color.blue);
        Debug.DrawLine(bottomRight, bottomLeft, Color.blue);
        Debug.DrawLine(bottomLeft, topLeft, Color.blue);
    }
}
```

### VR Teleoperation Interface

```csharp
// VRTeleoperation.cs
using UnityEngine;
using UnityEngine.XR;
using System.Collections.Generic;

public class VRTeleoperation : MonoBehaviour
{
    [Header("VR Controllers")]
    public GameObject leftController;
    public GameObject rightController;
    public Transform robotControlPoint;

    [Header("Teleoperation Settings")]
    public float linearSpeedScale = 0.5f;
    public float angularSpeedScale = 1.0f;
    public float jointSpeedScale = 1.0f;

    [Header("UI Elements")]
    public GameObject controlPanel;
    public GameObject statusDisplay;

    private InputDevice leftHandDevice;
    private InputDevice rightHandDevice;

    // Robot state
    private Vector3 targetPosition;
    private Quaternion targetOrientation;
    private Dictionary<string, float> targetJointPositions = new Dictionary<string, float>();

    void Start()
    {
        InitializeXRDevices();
        SetupUI();
    }

    void InitializeXRDevices()
    {
        List<InputDevice> devices = new List<InputDevice>();
        InputDevices.GetDevicesAtXRNode(XRNode.LeftHand, devices);
        if (devices.Count > 0)
            leftHandDevice = devices[0];

        devices.Clear();
        InputDevices.GetDevicesAtXRNode(XRNode.RightHand, devices);
        if (devices.Count > 0)
            rightHandDevice = devices[0];
    }

    void SetupUI()
    {
        // Initialize VR control panel
        if (controlPanel != null)
        {
            controlPanel.SetActive(true);
        }

        // Setup status display
        if (statusDisplay != null)
        {
            statusDisplay.SetActive(true);
        }
    }

    void Update()
    {
        HandleVRInput();
        UpdateRobotControls();
        SendControlCommands();
    }

    void HandleVRInput()
    {
        // Get controller poses
        if (leftHandDevice.isValid && leftHandDevice.TryGetFeatureValue(CommonUsages.devicePosition, out Vector3 leftPos))
        {
            leftController.transform.position = leftPos;
        }

        if (rightHandDevice.isValid && rightHandDevice.TryGetFeatureValue(CommonUsages.deviceRotation, out Quaternion rightRot))
        {
            rightController.transform.rotation = rightRot;
        }

        // Handle controller inputs
        HandleControllerInputs(leftHandDevice, XRNode.LeftHand);
        HandleControllerInputs(rightHandDevice, XRNode.RightHand);
    }

    void HandleControllerInputs(InputDevice device, XRNode node)
    {
        if (!device.isValid) return;

        // Get input values
        if (device.TryGetFeatureValue(CommonUsages.triggerButton, out bool triggerPressed))
        {
            if (triggerPressed)
            {
                Debug.Log($"{node} trigger pressed");
            }
        }

        if (device.TryGetFeatureValue(CommonUsages.primaryButton, out bool primaryButton))
        {
            if (primaryButton)
            {
                Debug.Log($"{node} primary button pressed");
            }
        }

        if (device.TryGetFeatureValue(CommonUsages.primary2DAxis, out Vector2 thumbstick))
        {
            // Use thumbstick for movement control
            if (node == XRNode.RightHand)
            {
                // Right hand thumbstick controls robot movement
                targetPosition += transform.forward * thumbstick.y * linearSpeedScale * Time.deltaTime;
                targetPosition += transform.right * thumbstick.x * linearSpeedScale * Time.deltaTime;
            }
            else if (node == XRNode.LeftHand)
            {
                // Left hand thumbstick controls robot rotation
                targetOrientation *= Quaternion.Euler(0, thumbstick.x * angularSpeedScale * Time.deltaTime, 0);
            }
        }
    }

    void UpdateRobotControls()
    {
        // Update robot control point based on VR inputs
        robotControlPoint.position = targetPosition;
        robotControlPoint.rotation = targetOrientation;

        // Update joint control targets based on hand positions
        UpdateJointTargets();
    }

    void UpdateJointTargets()
    {
        // Example: Map hand positions to robot joint targets
        if (leftHandDevice.isValid && rightHandDevice.isValid)
        {
            // Get hand positions relative to head (for more intuitive control)
            Vector3 headPosition = Camera.main.transform.position;
            Vector3 leftHandPos, rightHandPos;

            if (leftHandDevice.TryGetFeatureValue(CommonUsages.devicePosition, out leftHandPos) &&
                rightHandDevice.TryGetFeatureValue(CommonUsages.devicePosition, out rightHandPos))
            {
                // Calculate relative positions
                Vector3 leftRelPos = leftHandPos - headPosition;
                Vector3 rightRelPos = rightHandPos - headPosition;

                // Map to joint controls (example mapping)
                targetJointPositions["left_shoulder"] = MapToJointRange(leftRelPos.y, -0.5f, 0.5f, -1.57f, 1.57f);
                targetJointPositions["right_shoulder"] = MapToJointRange(rightRelPos.y, -0.5f, 0.5f, -1.57f, 1.57f);

                // Map forward/back position to elbow joints
                targetJointPositions["left_elbow"] = MapToJointRange(leftRelPos.z, -0.5f, 0.5f, 0f, 2.35f);
                targetJointPositions["right_elbow"] = MapToJointRange(rightRelPos.z, -0.5f, 0.5f, 0f, 2.35f);
            }
        }
    }

    float MapToJointRange(float value, float fromMin, float fromMax, float toMin, float toMax)
    {
        // Normalize value to 0-1 range
        float normalized = Mathf.InverseLerp(fromMin, fromMax, value);
        // Map to target range
        return Mathf.Lerp(toMin, toMax, normalized);
    }

    void SendControlCommands()
    {
        // Send commands to robot via ROS bridge
        SendMovementCommand();
        SendJointCommands();
    }

    void SendMovementCommand()
    {
        // Example: Send differential drive commands
        var cmdVelMsg = new
        {
            linear = new { x = targetPosition.x, y = targetPosition.y, z = targetPosition.z },
            angular = new { x = targetOrientation.x, y = targetOrientation.y, z = targetOrientation.z }
        };

        // Send via ROS connector (implement based on your connector)
        // rosConnector.SendCommand("/cmd_vel", "geometry_msgs/Twist", cmdVelMsg);
    }

    void SendJointCommands()
    {
        // Send joint position commands
        var jointCmdMsg = new
        {
            name = new List<string>(targetJointPositions.Keys),
            position = new List<float>(targetJointPositions.Values),
            velocity = new List<float>(new float[targetJointPositions.Count]),
            effort = new List<float>(new float[targetJointPositions.Count])
        };

        // Send via ROS connector
        // rosConnector.SendCommand("/joint_commands", "sensor_msgs/JointState", jointCmdMsg);
    }

    public void ToggleControlMode()
    {
        // Switch between different control modes
        // E.g., direct position control vs. impedance control vs. task-space control
    }
}
```

### Unity-ROS Bridge Message Handler

```csharp
// MessageHandler.cs
using System.Collections.Generic;
using UnityEngine;

public class MessageHandler : MonoBehaviour
{
    private Dictionary<string, System.Action<object>> messageHandlers =
        new Dictionary<string, System.Action<object>>();

    void Start()
    {
        InitializeMessageHandlers();
    }

    void InitializeMessageHandlers()
    {
        // Register message handlers for different ROS message types
        RegisterHandler("sensor_msgs/JointState", HandleJointStateMessage);
        RegisterHandler("sensor_msgs/LaserScan", HandleLaserScanMessage);
        RegisterHandler("sensor_msgs/Image", HandleImageMessage);
        RegisterHandler("geometry_msgs/Twist", HandleTwistMessage);
        RegisterHandler("nav_msgs/Odometry", HandleOdometryMessage);
    }

    public void RegisterHandler(string messageType, System.Action<object> handler)
    {
        messageHandlers[messageType] = handler;
    }

    public void ProcessMessage(string messageType, object messageData)
    {
        if (messageHandlers.ContainsKey(messageType))
        {
            messageHandlers[messageType](messageData);
        }
        else
        {
            Debug.LogWarning($"No handler registered for message type: {messageType}");
        }
    }

    void HandleJointStateMessage(object messageData)
    {
        // Cast to dynamic to access properties
        dynamic msg = messageData;

        var jointNames = msg.name;
        var positions = msg.position;

        // Update robot visualization
        RobotVisualization robotVis = FindObjectOfType<RobotVisualization>();
        if (robotVis != null)
        {
            for (int i = 0; i < jointNames.Count && i < positions.Count; i++)
            {
                robotVis.UpdateJointPosition(jointNames[i], (float)positions[i]);
            }
        }
    }

    void HandleLaserScanMessage(object messageData)
    {
        dynamic msg = messageData;

        // Extract laser scan data
        var ranges = msg.ranges;
        float angleMin = msg.angle_min;
        float angleMax = msg.angle_max;
        float angleIncrement = msg.angle_increment;

        // Visualize LiDAR data
        VisualizeLaserScan(ranges, angleMin, angleMax, angleIncrement);
    }

    void VisualizeLaserScan(dynamic ranges, float angleMin, float angleMax, float angleIncrement)
    {
        // Create or update LiDAR visualization
        GameObject lidarGO = GameObject.Find("LiDAR_Visualization");
        if (lidarGO == null)
        {
            lidarGO = new GameObject("LiDAR_Visualization");
        }

        LineRenderer lineRenderer = lidarGO.GetComponent<LineRenderer>();
        if (lineRenderer == null)
        {
            lineRenderer = lidarGO.AddComponent<LineRenderer>();
            lineRenderer.material = new Material(Shader.Find("Sprites/Default"));
            lineRenderer.color = Color.red;
            lineRenderer.widthMultiplier = 0.02f;
        }

        // Calculate number of valid ranges
        int validCount = 0;
        for (int i = 0; i < ranges.Count; i++)
        {
            if ((float)ranges[i] > 0.01f) // Filter out invalid ranges
                validCount++;
        }

        lineRenderer.positionCount = validCount;

        int lineIndex = 0;
        for (int i = 0; i < ranges.Count; i++)
        {
            float range = (float)ranges[i];
            if (range > 0.01f) // Valid range
            {
                float angle = angleMin + i * angleIncrement;
                Vector3 position = new Vector3(
                    Mathf.Cos(angle) * range,
                    0.1f, // Height above ground
                    Mathf.Sin(angle) * range
                );

                lineRenderer.SetPosition(lineIndex, position);
                lineIndex++;
            }
        }
    }

    void HandleImageMessage(object messageData)
    {
        dynamic msg = messageData;

        // Extract image data (compressed format)
        var imageData = msg.data;
        int width = msg.width;
        int height = msg.height;
        string encoding = msg.encoding;

        // Convert and display image
        Texture2D texture = ConvertImageMessageToTexture(imageData, width, height, encoding);
        DisplayImage(texture);
    }

    Texture2D ConvertImageMessageToTexture(dynamic imageData, int width, int height, string encoding)
    {
        // This is a simplified example - in practice, you'd need to handle
        // different encodings and potentially decompress compressed images
        Texture2D texture = new Texture2D(width, height);

        // For now, we'll create a dummy texture
        // In a real implementation, you'd decode the image data based on encoding
        Color[] colors = new Color[width * height];
        for (int i = 0; i < colors.Length; i++)
        {
            colors[i] = Color.gray; // Placeholder
        }

        texture.SetPixels(colors);
        texture.Apply();

        return texture;
    }

    void DisplayImage(Texture2D texture)
    {
        // Find a UI RawImage component to display the texture
        UnityEngine.UI.RawImage imageComponent =
            GameObject.Find("CameraFeed").GetComponent<UnityEngine.UI.RawImage>();

        if (imageComponent != null)
        {
            imageComponent.texture = texture;
        }
    }

    void HandleTwistMessage(object messageData)
    {
        dynamic msg = messageData;

        float linearX = msg.linear.x;
        float linearY = msg.linear.y;
        float linearZ = msg.linear.z;
        float angularX = msg.angular.x;
        float angularY = msg.angular.y;
        float angularZ = msg.angular.z;

        // Update robot movement visualization
        UpdateRobotMovement(linearX, linearY, linearZ, angularX, angularY, angularZ);
    }

    void UpdateRobotMovement(float linearX, float linearY, float linearZ,
                           float angularX, float angularY, float angularZ)
    {
        // Update robot visualization based on velocity commands
        RobotVisualization robotVis = FindObjectOfType<RobotVisualization>();
        if (robotVis != null)
        {
            // This could animate the robot based on commanded velocities
            // For example, wheel rotations for differential drive robots
        }
    }

    void HandleOdometryMessage(object messageData)
    {
        dynamic msg = messageData;

        // Extract pose
        var pose = msg.pose.pose;
        float posX = pose.position.x;
        float posY = pose.position.y;
        float posZ = pose.position.z;
        float rotX = pose.orientation.x;
        float rotY = pose.orientation.y;
        float rotZ = pose.orientation.z;
        float rotW = pose.orientation.w;

        // Extract twist (velocity)
        var twist = msg.twist.twist;
        float linVelX = twist.linear.x;
        float linVelY = twist.linear.y;
        float linVelZ = twist.linear.z;
        float angVelX = twist.angular.x;
        float angVelY = twist.angular.y;
        float angVelZ = twist.angular.z;

        // Update robot position and orientation
        UpdateRobotPose(new Vector3(posX, posY, posZ),
                       new Quaternion(rotX, rotY, rotZ, rotW));
    }

    void UpdateRobotPose(Vector3 position, Quaternion orientation)
    {
        RobotVisualization robotVis = FindObjectOfType<RobotVisualization>();
        if (robotVis != null)
        {
            // Update the robot's root position and orientation
            robotVis.transform.position = position;
            robotVis.transform.rotation = orientation;
        }
    }
}
```

## Hands-on

### Exercise 1: Create a VR Teleoperation Interface

Build a complete VR teleoperation system for robot control:

```csharp
// VRTeleoperationSystem.cs
using UnityEngine;
using UnityEngine.XR;
using System.Collections.Generic;

public class VRTeleoperationSystem : MonoBehaviour
{
    [Header("Robot Control")]
    public RobotVisualization robotVisualization;
    public float moveSpeed = 1.0f;
    public float turnSpeed = 45.0f;
    public float jointSpeed = 0.5f;

    [Header("VR Setup")]
    public Transform head;
    public Transform leftController;
    public Transform rightController;
    public LayerMask interactionLayer;

    [Header("UI Panels")]
    public GameObject controlPanel;
    public GameObject statusPanel;
    public UnityEngine.UI.Text statusText;

    // Robot state
    private Vector3 robotPosition;
    private Quaternion robotRotation;
    private Dictionary<string, float> robotJointPositions = new Dictionary<string, float>();

    // Input state
    private InputDevice leftHandDevice;
    private InputDevice rightHandDevice;
    private bool grabActive = false;
    private bool laserActive = false;

    void Start()
    {
        InitializeXR();
        InitializeRobotState();
        SetupUI();
    }

    void InitializeXR()
    {
        List<InputDevice> devices = new List<InputDevice>();

        // Get left controller
        InputDevices.GetDevicesAtXRNode(XRNode.LeftHand, devices);
        if (devices.Count > 0) leftHandDevice = devices[0];

        // Get right controller
        devices.Clear();
        InputDevices.GetDevicesAtXRNode(XRNode.RightHand, devices);
        if (devices.Count > 0) rightHandDevice = devices[0];

        Debug.Log("XR Devices initialized");
    }

    void InitializeRobotState()
    {
        if (robotVisualization != null)
        {
            robotPosition = robotVisualization.transform.position;
            robotRotation = robotVisualization.transform.rotation;
        }
    }

    void SetupUI()
    {
        if (controlPanel != null) controlPanel.SetActive(true);
        if (statusPanel != null) statusPanel.SetActive(true);
        if (statusText != null) statusText.text = "VR Teleoperation Ready";
    }

    void Update()
    {
        UpdateControllers();
        ProcessInputs();
        UpdateRobotState();
        SendCommands();
    }

    void UpdateControllers()
    {
        // Update controller transforms
        if (leftHandDevice.isValid)
        {
            if (leftHandDevice.TryGetFeatureValue(CommonUsages.devicePosition, out Vector3 pos))
                leftController.position = pos;
            if (leftHandDevice.TryGetFeatureValue(CommonUsages.deviceRotation, out Quaternion rot))
                leftController.rotation = rot;
        }

        if (rightHandDevice.isValid)
        {
            if (rightHandDevice.TryGetFeatureValue(CommonUsages.devicePosition, out Vector3 pos))
                rightController.position = pos;
            if (rightHandDevice.TryGetFeatureValue(CommonUsages.deviceRotation, out Quaternion rot))
                rightController.rotation = rot;
        }
    }

    void ProcessInputs()
    {
        // Left controller inputs
        if (leftHandDevice.isValid)
        {
            // Trigger for laser pointer
            if (leftHandDevice.TryGetFeatureValue(CommonUsages.triggerButton, out bool trigger))
                laserActive = trigger;

            // Grip for grab interaction
            if (leftHandDevice.TryGetFeatureValue(CommonUsages.gripButton, out bool grip))
                grabActive = grip;

            // Thumbstick for movement
            if (leftHandDevice.TryGetFeatureValue(CommonUsages.primary2DAxis, out Vector2 stick))
            {
                // Move robot based on head orientation
                robotPosition += head.forward * stick.y * moveSpeed * Time.deltaTime;
                robotPosition += head.right * stick.x * moveSpeed * Time.deltaTime;

                // Rotate robot
                robotRotation *= Quaternion.Euler(0, stick.x * turnSpeed * Time.deltaTime, 0);
            }
        }

        // Right controller inputs
        if (rightHandDevice.isValid)
        {
            // A button for emergency stop
            if (rightHandDevice.TryGetFeatureValue(CommonUsages.primaryButton, out bool aButton))
            {
                if (aButton)
                {
                    EmergencyStop();
                }
            }

            // B button for mode switch
            if (rightHandDevice.TryGetFeatureValue(CommonUsages.secondaryButton, out bool bButton))
            {
                if (bButton)
                {
                    SwitchControlMode();
                }
            }

            // Thumbstick for fine position control
            if (rightHandDevice.TryGetFeatureValue(CommonUsages.primary2DAxis, out Vector2 rightStick))
            {
                // Fine adjustment of robot position
                robotPosition += head.up * rightStick.y * moveSpeed * 0.1f * Time.deltaTime;
                robotPosition += head.right * rightStick.x * moveSpeed * 0.1f * Time.deltaTime;
            }
        }

        // Update laser pointer visualization
        UpdateLaserPointer();
    }

    void UpdateLaserPointer()
    {
        if (laserActive)
        {
            RaycastHit hit;
            Vector3 startPos = leftController.position;
            Vector3 direction = leftController.forward;

            Debug.DrawRay(startPos, direction * 100f, Color.red);

            if (Physics.Raycast(startPos, direction, out hit, 100f, interactionLayer))
            {
                // Highlight interactable object
                HighlightObject(hit.collider.gameObject);
            }
        }
    }

    void HighlightObject(GameObject obj)
    {
        // Add temporary highlight effect
        Renderer rend = obj.GetComponent<Renderer>();
        if (rend != null)
        {
            // Store original material
            if (!rend.sharedMaterials[0].HasProperty("_EmissionColor"))
            {
                Material tempMat = new Material(rend.sharedMaterials[0]);
                rend.material = tempMat;
            }

            // Apply highlight
            Color highlightColor = new Color(1f, 0.8f, 0.2f, 1f);
            rend.material.SetColor("_EmissionColor", highlightColor * 0.5f);

            // Reset after delay
            Invoke("ResetHighlight", 0.1f, rend);
        }
    }

    void ResetHighlight(Renderer rend)
    {
        if (rend != null)
        {
            rend.material.SetColor("_EmissionColor", Color.black);
        }
    }

    void UpdateRobotState()
    {
        if (robotVisualization != null)
        {
            // Smoothly interpolate to target position and rotation
            robotVisualization.transform.position =
                Vector3.Lerp(robotVisualization.transform.position, robotPosition, Time.deltaTime * 5f);
            robotVisualization.transform.rotation =
                Quaternion.Slerp(robotVisualization.transform.rotation, robotRotation, Time.deltaTime * 5f);
        }

        // Update status text
        if (statusText != null)
        {
            statusText.text = $"Position: {robotPosition}\nRotation: {robotRotation.eulerAngles}";
        }
    }

    void SendCommands()
    {
        // Send movement commands to robot via ROS bridge
        // This would typically send Twist messages for differential drive
        SendMovementCommand();
    }

    void SendMovementCommand()
    {
        // Calculate linear and angular velocities based on position changes
        Vector3 linearVelocity = (robotPosition - robotVisualization.transform.position) / Time.deltaTime;
        Vector3 angularVelocity = (robotRotation.eulerAngles - robotVisualization.transform.rotation.eulerAngles) / Time.deltaTime;

        // Create Twist message
        var twistMsg = new
        {
            linear = new { x = linearVelocity.x, y = linearVelocity.y, z = linearVelocity.z },
            angular = new { x = angularVelocity.x, y = angularVelocity.y, z = angularVelocity.z }
        };

        // Send via ROS connector (implementation would depend on your setup)
        // rosConnector.SendCommand("/cmd_vel", "geometry_msgs/Twist", twistMsg);
    }

    void EmergencyStop()
    {
        // Send emergency stop command
        var stopMsg = new { linear = new { x = 0.0, y = 0.0, z = 0.0 }, angular = new { x = 0.0, y = 0.0, z = 0.0 } };
        // rosConnector.SendCommand("/cmd_vel", "geometry_msgs/Twist", stopMsg);

        Debug.Log("Emergency stop activated!");
    }

    void SwitchControlMode()
    {
        Debug.Log("Switching control mode...");
        // Implementation would depend on your robot's capabilities
        // Could switch between position control, velocity control, or direct joint control
    }
}
```

### Exercise 2: Implement Advanced Visualization Features

Create advanced visualization features for sensor data and robot state:

```csharp
// AdvancedVisualization.cs
using UnityEngine;
using System.Collections.Generic;

public class AdvancedVisualization : MonoBehaviour
{
    [Header("Sensor Visualization")]
    public bool showLidarData = true;
    public bool showCameraFrustum = true;
    public bool showRobotTrajectory = true;
    public bool showCollisionMeshes = false;

    [Header("Visualization Settings")]
    public Color lidarColor = Color.red;
    public Color cameraColor = Color.blue;
    public Color trajectoryColor = Color.yellow;
    public float pointSize = 0.05f;
    public int maxTrajectoryPoints = 500;

    [Header("GameObjects")]
    public Transform robotTransform;
    public GameObject visualizationParent;

    // Data storage
    private Queue<Vector3> trajectoryPoints = new Queue<Vector3>();
    private LineRenderer trajectoryRenderer;
    private List<GameObject> lidarPoints = new List<GameObject>();
    private List<GameObject> cameraFrustums = new List<GameObject>();

    void Start()
    {
        InitializeVisualization();
    }

    void InitializeVisualization()
    {
        // Create trajectory renderer
        GameObject trajGO = new GameObject("RobotTrajectory");
        trajGO.transform.SetParent(visualizationParent);
        trajectoryRenderer = trajGO.AddComponent<LineRenderer>();
        trajectoryRenderer.material = new Material(Shader.Find("Sprites/Default"));
        trajectoryRenderer.startWidth = 0.05f;
        trajectoryRenderer.endWidth = 0.05f;
        trajectoryRenderer.startColor = trajectoryColor;
        trajectoryRenderer.endColor = trajectoryColor;
        trajectoryRenderer.positionCount = 0;

        Debug.Log("Advanced visualization initialized");
    }

    void Update()
    {
        UpdateTrajectory();
        UpdateLidarVisualization();
        UpdateCameraVisualization();
    }

    public void AddTrajectoryPoint(Vector3 point)
    {
        if (showRobotTrajectory)
        {
            trajectoryPoints.Enqueue(point);

            // Limit trajectory length
            if (trajectoryPoints.Count > maxTrajectoryPoints)
            {
                trajectoryPoints.Dequeue();
            }

            UpdateTrajectory();
        }
    }

    void UpdateTrajectory()
    {
        if (trajectoryPoints.Count > 1)
        {
            Vector3[] pointsArray = trajectoryPoints.ToArray();
            trajectoryRenderer.positionCount = pointsArray.Length;
            trajectoryRenderer.SetPositions(pointsArray);
        }
    }

    public void UpdateLidarData(List<Vector3> lidarPointsList)
    {
        if (!showLidarData) return;

        // Clear existing points
        foreach (GameObject point in lidarPoints)
        {
            DestroyImmediate(point);
        }
        lidarPoints.Clear();

        // Create new points
        foreach (Vector3 point in lidarPointsList)
        {
            GameObject lidarPoint = GameObject.CreatePrimitive(PrimitiveType.Sphere);
            lidarPoint.transform.position = point;
            lidarPoint.transform.localScale = Vector3.one * pointSize;

            Renderer rend = lidarPoint.GetComponent<Renderer>();
            rend.material.color = lidarColor;
            rend.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;

            lidarPoint.layer = LayerMask.NameToLayer("UI"); // Don't cast shadows

            // Parent to visualization group
            lidarPoint.transform.SetParent(visualizationParent);
            lidarPoints.Add(lidarPoint);
        }
    }

    public void UpdateCameraData(float fov, float aspectRatio, float nearClip, float farClip)
    {
        if (!showCameraFrustum) return;

        // Clear existing frustums
        foreach (GameObject frustum in cameraFrustums)
        {
            DestroyImmediate(frustum);
        }
        cameraFrustums.Clear();

        // Create camera frustum visualization
        GameObject camFrustum = new GameObject("CameraFrustum");
        LineRenderer lr = camFrustum.AddComponent<LineRenderer>();
        lr.material = new Material(Shader.Find("Sprites/Default"));
        lr.startWidth = 0.02f;
        lr.endWidth = 0.02f;
        lr.startColor = cameraColor;
        lr.endColor = cameraColor;

        // Calculate frustum corners
        float tanHalfFov = Mathf.Tan(fov * 0.5f * Mathf.Deg2Rad);
        float heightNear = nearClip * tanHalfFov;
        float widthNear = heightNear * aspectRatio;

        float heightFar = farClip * tanHalfFov;
        float widthFar = heightFar * aspectRatio;

        // Define frustum corners
        Vector3[] corners = new Vector3[9]; // 8 corners + closing line

        // Near plane
        corners[0] = robotTransform.position + robotTransform.forward * nearClip +
                     robotTransform.up * heightNear + robotTransform.right * widthNear; // Top-right
        corners[1] = robotTransform.position + robotTransform.forward * nearClip +
                     robotTransform.up * heightNear - robotTransform.right * widthNear; // Top-left
        corners[2] = robotTransform.position + robotTransform.forward * nearClip -
                     robotTransform.up * heightNear - robotTransform.right * widthNear; // Bottom-left
        corners[3] = robotTransform.position + robotTransform.forward * nearClip -
                     robotTransform.up * heightNear + robotTransform.right * widthNear; // Bottom-right

        // Far plane
        corners[4] = robotTransform.position + robotTransform.forward * farClip +
                     robotTransform.up * heightFar + robotTransform.right * widthFar; // Top-right
        corners[5] = robotTransform.position + robotTransform.forward * farClip +
                     robotTransform.up * heightFar - robotTransform.right * widthFar; // Top-left
        corners[6] = robotTransform.position + robotTransform.forward * farClip -
                     robotTransform.up * heightFar - robotTransform.right * widthFar; // Bottom-left
        corners[7] = robotTransform.position + robotTransform.forward * farClip -
                     robotTransform.up * heightFar + robotTransform.right * widthFar; // Bottom-right
        corners[8] = corners[0]; // Close the loop

        lr.positionCount = 9;
        lr.SetPositions(corners);

        // Add lines connecting near and far planes
        for (int i = 0; i < 4; i++)
        {
            DrawLine(lr, corners[i], corners[i + 4], cameraColor);
        }

        camFrustum.transform.SetParent(visualizationParent);
        cameraFrustums.Add(camFrustum);
    }

    void DrawLine(LineRenderer lr, Vector3 start, Vector3 end, Color color)
    {
        lr.positionCount += 2;
        Vector3[] positions = new Vector3[lr.positionCount];
        for (int i = 0; i < positions.Length - 2; i++)
        {
            positions[i] = lr.GetPosition(i);
        }
        positions[positions.Length - 2] = start;
        positions[positions.Length - 1] = end;
        lr.SetPositions(positions);
    }

    public void ToggleLidarVisualization(bool show)
    {
        showLidarData = show;
        if (!show)
        {
            foreach (GameObject point in lidarPoints)
            {
                DestroyImmediate(point);
            }
            lidarPoints.Clear();
        }
    }

    public void ToggleCameraVisualization(bool show)
    {
        showCameraFrustum = show;
        if (!show)
        {
            foreach (GameObject frustum in cameraFrustums)
            {
                DestroyImmediate(frustum);
            }
            cameraFrustums.Clear();
        }
    }

    public void ToggleTrajectoryVisualization(bool show)
    {
        showRobotTrajectory = show;
        if (!show)
        {
            trajectoryRenderer.positionCount = 0;
            trajectoryPoints.Clear();
        }
    }

    public void ClearAllVisualizations()
    {
        // Clear trajectory
        trajectoryRenderer.positionCount = 0;
        trajectoryPoints.Clear();

        // Clear LiDAR points
        foreach (GameObject point in lidarPoints)
        {
            DestroyImmediate(point);
        }
        lidarPoints.Clear();

        // Clear camera frustums
        foreach (GameObject frustum in cameraFrustums)
        {
            DestroyImmediate(frustum);
        }
        cameraFrustums.Clear();

        Debug.Log("All visualizations cleared");
    }

    void OnDestroy()
    {
        ClearAllVisualizations();
    }
}
```

## Summary

Unity provides a powerful platform for creating immersive human-robot interaction experiences, enabling advanced visualization, teleoperation interfaces, and training simulations. The combination of high-fidelity graphics, physics simulation, and VR/AR support makes Unity an ideal tool for bridging the gap between human operators and robotic systems.

Key takeaways from this chapter:
- Unity-ROS integration enables real-time communication between Unity and robotic systems
- VR/AR interfaces provide immersive teleoperation capabilities for remote robot control
- Advanced visualization techniques enhance situational awareness and robot monitoring
- Physics simulation in Unity allows for realistic interaction prototyping
- Multi-platform deployment enables access to robot systems from various devices

This foundation in Unity-based human-robot interaction prepares you for creating sophisticated interfaces that enhance the effectiveness and safety of human-robot collaboration.