---
sidebar_position: 11
title: Chapter 11 - Cognitive Planning with LLMs
description: "Learn to use Large Language Models for natural language understanding and task planning in robotics"
---

# Chapter 11: Cognitive Planning with LLMs

## Overview

Large Language Models (LLMs) have revolutionized the field of natural language processing and are now playing a crucial role in robotics, particularly in cognitive planning and task decomposition. This chapter explores how LLMs can be integrated with robotics systems to translate high-level natural language commands into executable robot actions.

The cognitive planning process involves multiple stages: interpreting natural language commands, decomposing complex tasks into atomic actions, reasoning about the environment and constraints, and generating executable plans for robotic systems. By leveraging LLMs, robots can understand nuanced instructions, adapt to changing circumstances, and engage in more natural human-robot collaboration.

We'll examine how to effectively prompt LLMs for robotics applications, design appropriate planning architectures, and integrate cognitive planning systems with ROS 2. The chapter provides practical examples of translating natural language commands into robot behaviors using various LLM frameworks.

## Concepts

### Natural Language Understanding for Robotics

Natural Language Understanding (NLU) in robotics involves interpreting human language commands and translating them into structured representations that robots can execute. This process includes:

- **Intent Recognition**: Identifying the user's goal or intention
- **Entity Extraction**: Recognizing objects, locations, and parameters
- **Context Awareness**: Understanding the environment and current state
- **Ambiguity Resolution**: Clarifying unclear or incomplete instructions

### LLM Integration Patterns

LLMs can be integrated with robotic systems in several patterns:

- **Direct Integration**: Using LLM APIs directly for command interpretation
- **Chain-of-Thought Reasoning**: Breaking down complex tasks into reasoning steps
- **Few-Shot Learning**: Providing examples to guide LLM behavior
- **Tool Integration**: Combining LLMs with external tools and APIs
- **Memory Systems**: Maintaining context across multiple interactions

### Task Decomposition and Planning

The cognitive planning process involves:

1. **Command Interpretation**: Understanding the high-level goal
2. **Task Decomposition**: Breaking down goals into subtasks
3. **Action Sequencing**: Ordering actions based on dependencies
4. **Constraint Checking**: Verifying feasibility and safety
5. **Plan Execution**: Executing the planned sequence of actions

### Prompt Engineering for Robotics

Effective prompting is crucial for robotics applications:

- **Role Definition**: Clearly defining the LLM's role as a robot planner
- **Context Provision**: Providing environmental and situational context
- **Output Formatting**: Specifying structured output formats
- **Safety Constraints**: Including safety and ethical considerations
- **Feedback Loops**: Incorporating robot feedback into future prompts

## Examples

### LLM-Based Task Planner Node

```python
# llm_task_planner.py
import rclpy
from rclpy.node import Node
import openai
import json
import re
from std_msgs.msg import String
from geometry_msgs.msg import Pose
from action_msgs.msg import GoalStatus
from your_robot_msgs.srv import PlanTask

class LLMTasksPlannerNode(Node):
    def __init__(self):
        super().__init__('llm_task_planner_node')

        # LLM configuration
        self.llm_model = 'gpt-4'  # or other available model
        self.openai_api_key = self.declare_parameter('openai_api_key', '').value

        if self.openai_api_key:
            openai.api_key = self.openai_api_key
        else:
            self.get_logger().warning('OpenAI API key not set, using mock responses')

        # Publishers
        self.plan_status_pub = self.create_publisher(String, 'task_plan_status', 10)
        self.action_sequence_pub = self.create_publisher(String, 'action_sequence', 10)

        # Services
        self.plan_task_srv = self.create_service(
            PlanTask, 'plan_task', self.plan_task_callback
        )

        # Parameters
        self.declare_parameter('max_tokens', 1000)
        self.declare_parameter('temperature', 0.3)
        self.declare_parameter('environment_context', '{}')

        # Robot capabilities
        self.robot_capabilities = {
            'navigation': ['move_to', 'go_to', 'navigate_to'],
            'manipulation': ['pick', 'place', 'grasp', 'release'],
            'interaction': ['speak', 'listen', 'gesture'],
            'perception': ['detect_object', 'locate', 'find']
        }

        self.get_logger().info('LLM Task Planner Node initialized')

    def plan_task_callback(self, request, response):
        """Plan a task based on natural language request"""
        try:
            command = request.command
            self.get_logger().info(f'Planning task for command: {command}')

            # Get environment context
            env_context = self.get_parameter('environment_context').value

            # Generate plan using LLM
            plan = self.generate_plan(command, env_context)

            if plan:
                response.success = True
                response.plan_json = json.dumps(plan)

                # Publish action sequence
                action_msg = String()
                action_msg.data = json.dumps(plan)
                self.action_sequence_pub.publish(action_msg)

                self.get_logger().info(f'Generated plan: {plan}')
            else:
                response.success = False
                response.error_message = 'Could not generate plan'

        except Exception as e:
            self.get_logger().error(f'Error planning task: {e}')
            response.success = False
            response.error_message = str(e)

        return response

    def generate_plan(self, command, env_context):
        """Generate a task plan using LLM"""
        # Create a structured prompt for the LLM
        prompt = self.create_planning_prompt(command, env_context)

        try:
            if self.openai_api_key:  # Use real LLM
                completion = openai.ChatCompletion.create(
                    model=self.llm_model,
                    messages=[
                        {"role": "system", "content": self.get_system_prompt()},
                        {"role": "user", "content": prompt}
                    ],
                    max_tokens=self.get_parameter('max_tokens').value,
                    temperature=self.get_parameter('temperature').value,
                    response_format={"type": "json_object"}
                )
                response_text = completion.choices[0].message.content
            else:  # Use mock response for demonstration
                response_text = self.mock_llm_response(command)

            # Parse the response
            plan = json.loads(response_text)

            # Validate the plan
            if self.validate_plan(plan):
                return plan
            else:
                self.get_logger().error('Generated plan is invalid')
                return None

        except json.JSONDecodeError:
            self.get_logger().error(f'Invalid JSON response from LLM: {response_text}')
            return None
        except Exception as e:
            self.get_logger().error(f'Error generating plan: {e}')
            return None

    def create_planning_prompt(self, command, env_context):
        """Create a structured prompt for task planning"""
        prompt = f"""
        You are a robot task planner. Your job is to convert natural language commands into executable robot actions.

        Environment Context:
        {env_context}

        Robot Capabilities:
        - Navigation: {self.robot_capabilities['navigation']}
        - Manipulation: {self.robot_capabilities['manipulation']}
        - Interaction: {self.robot_capabilities['interaction']}
        - Perception: {self.robot_capabilities['perception']}

        Command: {command}

        Instructions:
        1. Break down the command into a sequence of atomic actions
        2. Each action should be from the robot's capabilities
        3. Include necessary parameters for each action
        4. Consider environmental constraints
        5. Return the plan as a JSON array of action objects

        JSON Output Format:
        {{
          "command": "original command",
          "intent": "overall intent of the command",
          "actions": [
            {{
              "action": "action_name",
              "parameters": {{
                "param1": "value1",
                "param2": "value2"
              }},
              "description": "brief description of what this action does"
            }}
          ],
          "constraints": ["constraint1", "constraint2"],
          "estimated_duration": "estimated time in seconds"
        }}

        Generate the plan:
        """

        return prompt

    def get_system_prompt(self):
        """Get the system prompt for the LLM"""
        return """
        You are an expert robot task planner. Your role is to interpret natural language commands and generate executable plans for robots.

        Guidelines:
        1. Always return valid JSON
        2. Use only the robot's known capabilities
        3. Include necessary parameters for each action
        4. Consider safety and feasibility
        5. Break complex tasks into simple, sequential actions
        6. Include error handling considerations where appropriate
        """

    def validate_plan(self, plan):
        """Validate the generated plan"""
        required_keys = ['command', 'intent', 'actions', 'estimated_duration']

        for key in required_keys:
            if key not in plan:
                return False

        if not isinstance(plan['actions'], list):
            return False

        for action in plan['actions']:
            if 'action' not in action or 'parameters' not in action:
                return False

            # Check if action is in robot capabilities
            action_found = False
            for capability_category in self.robot_capabilities.values():
                if action['action'] in capability_category:
                    action_found = True
                    break

            if not action_found:
                return False

        return True

    def mock_llm_response(self, command):
        """Mock LLM response for demonstration without API key"""
        # This is a simplified mock - in reality, you'd have more sophisticated logic
        if 'clean the room' in command.lower():
            return json.dumps({
                "command": command,
                "intent": "clean the room by picking up trash and organizing objects",
                "actions": [
                    {
                        "action": "detect_object",
                        "parameters": {"object_type": "trash"},
                        "description": "Detect trash objects in the room"
                    },
                    {
                        "action": "navigate_to",
                        "parameters": {"location": "trash_location"},
                        "description": "Move to location of trash"
                    },
                    {
                        "action": "grasp",
                        "parameters": {"object_id": "trash_item"},
                        "description": "Pick up the trash item"
                    },
                    {
                        "action": "navigate_to",
                        "parameters": {"location": "trash_bin"},
                        "description": "Move to trash bin location"
                    },
                    {
                        "action": "release",
                        "parameters": {"object_id": "trash_item"},
                        "description": "Release trash in the bin"
                    }
                ],
                "constraints": ["avoid obstacles", "maintain balance"],
                "estimated_duration": 300
            })
        elif 'bring me water' in command.lower():
            return json.dumps({
                "command": command,
                "intent": "bring a bottle of water from kitchen to user",
                "actions": [
                    {
                        "action": "navigate_to",
                        "parameters": {"location": "kitchen"},
                        "description": "Go to kitchen"
                    },
                    {
                        "action": "detect_object",
                        "parameters": {"object_type": "water_bottle"},
                        "description": "Find water bottle"
                    },
                    {
                        "action": "grasp",
                        "parameters": {"object_id": "water_bottle"},
                        "description": "Grasp the water bottle"
                    },
                    {
                        "action": "navigate_to",
                        "parameters": {"location": "user_location"},
                        "description": "Return to user"
                    },
                    {
                        "action": "release",
                        "parameters": {"object_id": "water_bottle"},
                        "description": "Give water bottle to user"
                    }
                ],
                "constraints": ["avoid obstacles", "handle object carefully"],
                "estimated_duration": 180
            })
        else:
            # Default response for unrecognized commands
            return json.dumps({
                "command": command,
                "intent": "execute the requested action",
                "actions": [
                    {
                        "action": "speak",
                        "parameters": {"text": f"I'm not sure how to {command}. Can you be more specific?"},
                        "description": "Ask for clarification"
                    }
                ],
                "constraints": [],
                "estimated_duration": 10
            })

def main(args=None):
    rclpy.init(args=args)

    node = LLMTasksPlannerNode()

    try:
        rclpy.spin(node)
    except KeyboardInterrupt:
        node.get_logger().info('Shutting down LLM Task Planner Node')
    finally:
        node.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

### Chain-of-Thought Reasoning for Complex Tasks

```python
class ChainOfThoughtPlanner:
    def __init__(self, llm_client):
        self.client = llm_client
        self.max_reasoning_steps = 10

    def reason_about_task(self, command, context):
        """Use chain-of-thought reasoning to break down complex tasks"""
        prompt = f"""
        You are a robot cognitive planner. Use chain-of-thought reasoning to break down the following command into logical steps.

        Command: "{command}"

        Context: {context}

        Think step by step:
        1. What is the main goal?
        2. What subgoals need to be achieved?
        3. What are the prerequisites for each subgoal?
        4. How do I ensure success at each step?
        5. What could go wrong and how do I handle it?

        Provide your reasoning followed by a structured plan.

        Format:
        REASONING:
        [Your step-by-step reasoning here]

        PLAN:
        [JSON structured plan here]
        """

        response = self.client.chat.completions.create(
            model="gpt-4",
            messages=[{"role": "user", "content": prompt}],
            max_tokens=2000,
            temperature=0.2
        )

        reasoning_output = response.choices[0].message.content

        # Extract the plan from the reasoning output
        plan_start = reasoning_output.find("PLAN:")
        if plan_start != -1:
            plan_json_str = reasoning_output[plan_start + 5:].strip()
            try:
                plan = json.loads(plan_json_str)
                return plan, reasoning_output
            except json.JSONDecodeError:
                # If JSON parsing fails, try to extract the JSON part more carefully
                json_match = re.search(r'\{.*\}', reasoning_output, re.DOTALL)
                if json_match:
                    plan = json.loads(json_match.group())
                    return plan, reasoning_output

        return None, reasoning_output

    def validate_reasoning_steps(self, plan, command):
        """Validate that the reasoning steps lead to the desired outcome"""
        # Check if the plan achieves the original command's intent
        achieved_actions = [action['action'] for action in plan.get('actions', [])]

        # Basic validation - this would be more sophisticated in practice
        if len(achieved_actions) > 0:
            return True
        return False

class FewShotTaskPlanner:
    def __init__(self, llm_client):
        self.client = llm_client
        self.examples = self.create_examples()

    def create_examples(self):
        """Create few-shot examples for the LLM"""
        return [
            {
                "input": "Clean the living room",
                "output": {
                    "intent": "tidy up the living room by removing trash and organizing items",
                    "actions": [
                        {
                            "action": "detect_object",
                            "parameters": {"object_type": "trash"},
                            "description": "Scan for trash items"
                        },
                        {
                            "action": "navigate_to",
                            "parameters": {"location": "object_location"},
                            "description": "Go to trash item"
                        },
                        {
                            "action": "grasp",
                            "parameters": {"object_id": "trash_item"},
                            "description": "Pick up trash"
                        },
                        {
                            "action": "navigate_to",
                            "parameters": {"location": "disposal_area"},
                            "description": "Go to trash disposal area"
                        },
                        {
                            "action": "release",
                            "parameters": {"object_id": "trash_item"},
                            "description": "Dispose of trash"
                        }
                    ]
                }
            },
            {
                "input": "Bring me a cup of coffee from the kitchen",
                "output": {
                    "intent": "retrieve coffee from kitchen and deliver to user",
                    "actions": [
                        {
                            "action": "navigate_to",
                            "parameters": {"location": "kitchen"},
                            "description": "Go to kitchen"
                        },
                        {
                            "action": "detect_object",
                            "parameters": {"object_type": "coffee_cup"},
                            "description": "Locate coffee cup"
                        },
                        {
                            "action": "grasp",
                            "parameters": {"object_id": "coffee_cup"},
                            "description": "Pick up coffee cup"
                        },
                        {
                            "action": "navigate_to",
                            "parameters": {"location": "user_location"},
                            "description": "Return to user"
                        },
                        {
                            "action": "release",
                            "parameters": {"object_id": "coffee_cup"},
                            "description": "Give coffee to user"
                        }
                    ]
                }
            }
        ]

    def plan_with_examples(self, command, context):
        """Plan a task using few-shot examples"""
        examples_text = ""
        for i, example in enumerate(self.examples):
            examples_text += f"Example {i+1}:\n"
            examples_text += f"Input: {example['input']}\n"
            examples_text += f"Output: {json.dumps(example['output'])}\n\n"

        prompt = f"""
        You are a robot task planner. Given a natural language command, generate a structured plan of actions.

        Here are some examples:

        {examples_text}

        Now, for the new command:

        Command: "{command}"
        Context: {context}

        Output only the JSON plan without additional text:
        """

        response = self.client.chat.completions.create(
            model="gpt-4",
            messages=[
                {"role": "system", "content": "You are a precise robot task planner that outputs only valid JSON."},
                {"role": "user", "content": prompt}
            ],
            max_tokens=1000,
            temperature=0.1,
            response_format={"type": "json_object"}
        )

        plan = json.loads(response.choices[0].message.content)
        return plan
```

### ROS 2 Integration with LLM Planning

```python
import rclpy
from rclpy.node import Node
from rclpy.action import ActionClient
from rclpy.callback_groups import ReentrantCallbackGroup
from std_msgs.msg import String
from geometry_msgs.msg import Pose
from your_robot_msgs.action import NavigateToPose, ManipulateObject
import asyncio
import json

class IntegratedLLMPlannerNode(Node):
    def __init__(self):
        super().__init__('integrated_llm_planner_node')

        # Initialize LLM client
        self.llm_planner = LLMTasksPlannerNode()  # Use the planner from previous example

        # Action clients for robot execution
        self.nav_client = ActionClient(self, NavigateToPose, 'navigate_to_pose')
        self.manip_client = ActionClient(self, ManipulateObject, 'manipulate_object')

        # Publishers and subscribers
        self.plan_pub = self.create_publisher(String, 'execution_plan', 10)
        self.status_pub = self.create_publisher(String, 'planning_status', 10)

        self.command_sub = self.create_subscription(
            String, 'natural_language_command', self.command_callback, 10
        )

        # Callback group for async operations
        self.callback_group = ReentrantCallbackGroup()

        self.get_logger().info('Integrated LLM Planner Node initialized')

    def command_callback(self, msg):
        """Handle incoming natural language commands"""
        command = msg.data
        self.get_logger().info(f'Received command: {command}')

        # Plan the task asynchronously
        future = asyncio.run_coroutine_threadsafe(
            self.plan_and_execute(command),
            asyncio.new_event_loop()
        )

    async def plan_and_execute(self, command):
        """Plan and execute a command using LLM"""
        try:
            # Generate plan using LLM
            self.publish_status('generating_plan')
            plan = self.llm_planner.generate_plan(command, self.get_environment_context())

            if not plan:
                self.get_logger().error('Could not generate plan')
                self.publish_status('plan_failed')
                return

            # Publish the plan
            plan_msg = String()
            plan_msg.data = json.dumps(plan)
            self.plan_pub.publish(plan_msg)

            # Execute the plan
            self.publish_status('executing_plan')
            success = await self.execute_plan(plan)

            if success:
                self.get_logger().info('Plan executed successfully')
                self.publish_status('execution_successful')
            else:
                self.get_logger().error('Plan execution failed')
                self.publish_status('execution_failed')

        except Exception as e:
            self.get_logger().error(f'Error in plan and execute: {e}')
            self.publish_status(f'error: {str(e)}')

    async def execute_plan(self, plan):
        """Execute the generated plan step by step"""
        for i, action in enumerate(plan.get('actions', [])):
            self.get_logger().info(f'Executing action {i+1}/{len(plan["actions"])}: {action["action"]}')

            success = await self.execute_single_action(action)

            if not success:
                self.get_logger().error(f'Action failed: {action}')
                return False

            # Update status
            status_msg = String()
            status_msg.data = f'executing_action_{i+1}_of_{len(plan["actions"])}'
            self.status_pub.publish(status_msg)

        return True

    async def execute_single_action(self, action):
        """Execute a single action based on its type"""
        action_type = action['action']

        if action_type in ['move_to', 'go_to', 'navigate_to']:
            return await self.execute_navigation_action(action)
        elif action_type in ['pick', 'place', 'grasp', 'release']:
            return await self.execute_manipulation_action(action)
        elif action_type in ['speak', 'listen', 'gesture']:
            return await self.execute_interaction_action(action)
        elif action_type in ['detect_object', 'locate', 'find']:
            return await self.execute_perception_action(action)
        else:
            self.get_logger().warning(f'Unknown action type: {action_type}')
            return False

    async def execute_navigation_action(self, action):
        """Execute navigation action"""
        try:
            goal_msg = NavigateToPose.Goal()

            # Set target pose based on action parameters
            if 'location' in action['parameters']:
                # In a real system, you'd convert location name to coordinates
                location = action['parameters']['location']
                goal_msg.pose = self.get_pose_for_location(location)

            # Send navigation goal
            self.nav_client.wait_for_server()
            future = self.nav_client.send_goal_async(goal_msg)

            goal_handle = await future
            if not goal_handle.accepted:
                self.get_logger().error('Navigation goal rejected')
                return False

            result_future = goal_handle.get_result_async()
            result = await result_future

            return result.status == 2  # GoalStatus.STATUS_SUCCEEDED

        except Exception as e:
            self.get_logger().error(f'Navigation action failed: {e}')
            return False

    async def execute_manipulation_action(self, action):
        """Execute manipulation action"""
        try:
            goal_msg = ManipulateObject.Goal()

            # Set manipulation parameters
            goal_msg.object_id = action['parameters'].get('object_id', '')
            goal_msg.operation = action['action']  # 'grasp', 'release', etc.

            # Send manipulation goal
            self.manip_client.wait_for_server()
            future = self.manip_client.send_goal_async(goal_msg)

            goal_handle = await future
            if not goal_handle.accepted:
                self.get_logger().error('Manipulation goal rejected')
                return False

            result_future = goal_handle.get_result_async()
            result = await result_future

            return result.status == 2  # GoalStatus.STATUS_SUCCEEDED

        except Exception as e:
            self.get_logger().error(f'Manipulation action failed: {e}')
            return False

    def get_pose_for_location(self, location_name):
        """Convert location name to Pose (mock implementation)"""
        # In a real system, you'd have a map of named locations to coordinates
        locations = {
            'kitchen': Pose(position={'x': 5.0, 'y': 0.0, 'z': 0.0}),
            'living_room': Pose(position={'x': 0.0, 'y': 0.0, 'z': 0.0}),
            'bedroom': Pose(position={'x': -3.0, 'y': 2.0, 'z': 0.0}),
            'user_location': Pose(position={'x': 0.0, 'y': 0.0, 'z': 0.0})
        }

        return locations.get(location_name, Pose())

    def get_environment_context(self):
        """Get current environment context"""
        # In a real system, this would query environment state
        return {
            "robot_position": {"x": 0.0, "y": 0.0, "z": 0.0},
            "available_rooms": ["kitchen", "living_room", "bedroom"],
            "known_objects": ["cup", "bottle", "book", "trash"],
            "battery_level": 0.85,
            "current_time": "14:30"
        }

    def publish_status(self, status):
        """Publish planning status"""
        status_msg = String()
        status_msg.data = status
        self.status_pub.publish(status_msg)

def main(args=None):
    rclpy.init(args=args)

    node = IntegratedLLMPlannerNode()

    try:
        rclpy.spin(node)
    except KeyboardInterrupt:
        node.get_logger().info('Shutting down Integrated LLM Planner Node')
    finally:
        node.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Hands-on

### Exercise 1: Implement LLM-Based Task Planning

Create a complete LLM-based task planning system:

```python
#!/usr/bin/env python3
# Exercise: LLM-Based Task Planning
import rclpy
from rclpy.node import Node
import json
import asyncio
from std_msgs.msg import String
from geometry_msgs.msg import Pose

class LLMPlanningExercise(Node):
    def __init__(self):
        super().__init__('llm_planning_exercise')

        # Publishers
        self.plan_pub = self.create_publisher(String, 'generated_plan', 10)
        self.status_pub = self.create_publisher(String, 'planner_status', 10)

        # Subscribers
        self.command_sub = self.create_subscription(
            String, 'natural_command', self.command_callback, 10
        )

        # Mock LLM client (in real system, would use actual LLM API)
        self.llm_client = MockLLMClient()

        self.get_logger().info('LLM Planning Exercise Node Ready')

    def command_callback(self, msg):
        """Handle incoming commands"""
        command = msg.data
        self.get_logger().info(f'Received command: {command}')

        # Generate plan
        plan = self.generate_plan(command)

        if plan:
            # Publish plan
            plan_msg = String()
            plan_msg.data = json.dumps(plan)
            self.plan_pub.publish(plan_msg)

            self.get_logger().info(f'Generated plan: {json.dumps(plan, indent=2)}')

            # Update status
            status_msg = String()
            status_msg.data = 'plan_generated'
            self.status_pub.publish(status_msg)
        else:
            self.get_logger().error('Failed to generate plan')

    def generate_plan(self, command):
        """Generate a plan using LLM-style approach"""
        # Define robot capabilities
        capabilities = {
            'navigation': ['move_to', 'go_to', 'navigate_to', 'approach'],
            'manipulation': ['pick', 'place', 'grasp', 'release', 'take', 'put'],
            'interaction': ['speak', 'listen', 'ask', 'tell'],
            'perception': ['detect', 'find', 'locate', 'recognize']
        }

        # Create a prompt for our mock LLM
        prompt = f"""
        Command: {command}

        Available Actions:
        - Navigation: {capabilities['navigation']}
        - Manipulation: {capabilities['manipulation']}
        - Interaction: {capabilities['interaction']}
        - Perception: {capabilities['perception']}

        Convert the command to a sequence of actions in JSON format:
        {{
          "command": "{command}",
          "intent": "...",
          "actions": [
            {{
              "action": "...",
              "parameters": {{"...": "..."}},
              "description": "..."
            }}
          ],
          "estimated_duration": 0
        }}
        """

        # Use mock LLM to generate response
        response = self.llm_client.generate(prompt)

        try:
            plan = json.loads(response)
            return plan
        except json.JSONDecodeError:
            self.get_logger().error(f'Invalid JSON response: {response}')
            return None

class MockLLMClient:
    """Mock LLM client for demonstration without actual API"""
    def generate(self, prompt):
        """Generate response based on prompt content"""
        if 'clean the room' in prompt.lower():
            return json.dumps({
                "command": "clean the room",
                "intent": "tidy up the room by collecting trash",
                "actions": [
                    {
                        "action": "detect",
                        "parameters": {"object_type": "trash"},
                        "description": "Find trash objects in the room"
                    },
                    {
                        "action": "approach",
                        "parameters": {"location": "trash_location"},
                        "description": "Go to trash location"
                    },
                    {
                        "action": "grasp",
                        "parameters": {"object_id": "trash_item"},
                        "description": "Pick up the trash"
                    },
                    {
                        "action": "navigate_to",
                        "parameters": {"location": "trash_bin"},
                        "description": "Go to trash bin"
                    },
                    {
                        "action": "release",
                        "parameters": {"object_id": "trash_item"},
                        "description": "Dispose of trash"
                    }
                ],
                "estimated_duration": 300
            })
        elif 'bring me water' in prompt.lower():
            return json.dumps({
                "command": "bring me water",
                "intent": "fetch a bottle of water and bring to user",
                "actions": [
                    {
                        "action": "navigate_to",
                        "parameters": {"location": "kitchen"},
                        "description": "Go to kitchen"
                    },
                    {
                        "action": "detect",
                        "parameters": {"object_type": "water_bottle"},
                        "description": "Find water bottle"
                    },
                    {
                        "action": "grasp",
                        "parameters": {"object_id": "water_bottle"},
                        "description": "Pick up water bottle"
                    },
                    {
                        "action": "navigate_to",
                        "parameters": {"location": "user"},
                        "description": "Go to user location"
                    },
                    {
                        "action": "release",
                        "parameters": {"object_id": "water_bottle"},
                        "description": "Give water to user"
                    }
                ],
                "estimated_duration": 180
            })
        elif 'find my keys' in prompt.lower():
            return json.dumps({
                "command": "find my keys",
                "intent": "locate the user's keys in the house",
                "actions": [
                    {
                        "action": "detect",
                        "parameters": {"object_type": "keys"},
                        "description": "Look for keys"
                    },
                    {
                        "action": "locate",
                        "parameters": {"object_name": "keys"},
                        "description": "Determine location of keys"
                    },
                    {
                        "action": "approach",
                        "parameters": {"location": "keys_location"},
                        "description": "Go to keys location"
                    },
                    {
                        "action": "speak",
                        "parameters": {"text": "I found your keys at the entrance table"},
                        "description": "Tell user where keys are"
                    }
                ],
                "estimated_duration": 120
            })
        else:
            # Default response for unknown commands
            return json.dumps({
                "command": prompt.split('\n')[0].split(': ')[1] if ':' in prompt.split('\n')[0] else "unknown",
                "intent": "not sure what to do",
                "actions": [
                    {
                        "action": "speak",
                        "parameters": {"text": "I'm not sure how to do that. Can you be more specific?"},
                        "description": "Ask for clarification"
                    }
                ],
                "estimated_duration": 10
            })

def run_llm_planning_exercise():
    """Run the LLM planning exercise"""
    print("="*60)
    print("EXERCISE 1: LLM-Based Task Planning")
    print("="*60)
    print("This exercise demonstrates:")
    print("- Converting natural language to structured plans")
    print("- Using LLM-style prompting for task decomposition")
    print("- Generating executable action sequences")
    print("- Publishing plans to ROS 2 topics")
    print()
    print("Supported commands:")
    print("- 'clean the room'")
    print("- 'bring me water'")
    print("- 'find my keys'")
    print()
    print("To test, run:")
    print("$ ros2 run your_package llm_planning_exercise")
    print("$ ros2 topic pub /natural_command std_msgs/String '{data: \"clean the room\"}'")
    print()

def main(args=None):
    rclpy.init(args=args)

    node = LLMPlanningExercise()

    try:
        print("LLM Planning Exercise is running. Press Ctrl+C to stop.")
        rclpy.spin(node)
    except KeyboardInterrupt:
        node.get_logger().info('Shutting down...')
    finally:
        node.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

### Exercise 2: Advanced Cognitive Planning with Memory

Implement a cognitive planning system with memory and context awareness:

```python
#!/usr/bin/env python3
# Exercise: Advanced Cognitive Planning with Memory
import json
import copy
from datetime import datetime

class AdvancedCognitivePlanner:
    def __init__(self):
        self.memory = {
            'environment_map': {},
            'object_locations': {},
            'user_preferences': {},
            'task_history': [],
            'conversations': []
        }

        self.context_stack = []
        self.max_memory_items = 100

    def update_memory(self, category, key, value):
        """Update memory with new information"""
        if category not in self.memory:
            self.memory[category] = {}

        self.memory[category][key] = value

        # Limit memory size
        if len(self.memory[category]) > self.max_memory_items:
            # Remove oldest items (simple FIFO)
            oldest_key = next(iter(self.memory[category]))
            del self.memory[category][oldest_key]

    def get_context(self):
        """Get current context for LLM prompting"""
        return {
            'environment': self.memory['environment_map'],
            'known_objects': list(self.memory['object_locations'].keys()),
            'user_preferences': self.memory['user_preferences'],
            'recent_tasks': self.memory['task_history'][-5:],  # Last 5 tasks
            'current_time': str(datetime.now())
        }

    def plan_with_memory(self, command):
        """Plan a task using memory and context"""
        context = self.get_context()

        # Create detailed prompt with context
        prompt = f"""
        You are an advanced robot cognitive planner with memory.

        Current Context:
        - Environment Map: {context['environment']}
        - Known Objects: {context['known_objects']}
        - User Preferences: {context['user_preferences']}
        - Recent Tasks: {context['recent_tasks']}
        - Current Time: {context['current_time']}

        New Command: {command}

        Instructions:
        1. Check if you have relevant information in context
        2. If the command is similar to a past task, consider adapting the solution
        3. Account for user preferences when planning
        4. Consider the environment layout in navigation decisions
        5. Generate a detailed plan with safety considerations

        Output JSON format:
        {{
          "command": "{command}",
          "intent": "...",
          "relevant_context": "...",
          "plan": [
            {{
              "action": "...",
              "parameters": {{}},
              "reasoning": "...",
              "expected_outcome": "...",
              "contingency_plan": "..."
            }}
          ],
          "confidence": 0.0-1.0,
          "estimated_duration": seconds
        }}
        """

        # Generate plan (using mock implementation)
        plan = self.mock_generate_with_memory(prompt, command)

        # Store task in history
        self.memory['task_history'].append({
            'command': command,
            'plan': plan,
            'timestamp': str(datetime.now())
        })

        # Limit task history
        if len(self.memory['task_history']) > 20:
            self.memory['task_history'] = self.memory['task_history'][-20:]

        return plan

    def mock_generate_with_memory(self, prompt, command):
        """Mock plan generation that considers memory"""
        # This is a simplified version - a real implementation would use an actual LLM

        # Check for similar past tasks
        similar_task = self.find_similar_task(command)

        if similar_task:
            # Adapt the previous plan
            base_plan = similar_task['plan']
            adapted_plan = self.adapt_plan(base_plan, command)
            return adapted_plan

        # Otherwise generate new plan
        if 'water' in command.lower():
            return {
                "command": command,
                "intent": "fetch drink for user",
                "relevant_context": "kitchen location, user preferences for drinks",
                "plan": [
                    {
                        "action": "navigate_to",
                        "parameters": {"location": "kitchen"},
                        "reasoning": "Water is typically in the kitchen",
                        "expected_outcome": "Arrive at kitchen location",
                        "contingency_plan": "If kitchen is locked, ask for access"
                    },
                    {
                        "action": "detect",
                        "parameters": {"object_type": "water_container"},
                        "reasoning": "Look for water bottles or cups",
                        "expected_outcome": "Locate water source",
                        "contingency_plan": "If no water found, check fridge"
                    },
                    {
                        "action": "grasp",
                        "parameters": {"object_id": "water_container"},
                        "reasoning": "Pick up the water container",
                        "expected_outcome": "Successfully grasp water",
                        "contingency_plan": "If too heavy, ask for help"
                    },
                    {
                        "action": "navigate_to",
                        "parameters": {"location": "user_location"},
                        "reasoning": "Return to user with water",
                        "expected_outcome": "Deliver water to user",
                        "contingency_plan": "If user moved, ask for new location"
                    },
                    {
                        "action": "release",
                        "parameters": {"object_id": "water_container"},
                        "reasoning": "Give water to user",
                        "expected_outcome": "User receives water",
                        "contingency_plan": "Keep hold if user not ready"
                    }
                ],
                "confidence": 0.85,
                "estimated_duration": 180
            }
        elif 'clean' in command.lower():
            return {
                "command": command,
                "intent": "tidy up the designated area",
                "relevant_context": "trash locations, cleaning supplies location",
                "plan": [
                    {
                        "action": "detect",
                        "parameters": {"object_type": "trash_or_clutter"},
                        "reasoning": "Identify items that need to be cleaned",
                        "expected_outcome": "Create list of items to clean",
                        "contingency_plan": "If too many items, prioritize"
                    },
                    {
                        "action": "classify",
                        "parameters": {"object_list": "identified_objects"},
                        "reasoning": "Determine appropriate action for each item",
                        "expected_outcome": "Sorted list of actions needed",
                        "contingency_plan": "Ask for help with unknown objects"
                    },
                    {
                        "action": "navigate_to",
                        "parameters": {"location": "first_item_location"},
                        "reasoning": "Go to first item to clean",
                        "expected_outcome": "Arrive at cleaning location",
                        "contingency_plan": "If blocked, find alternative route"
                    }
                ],
                "confidence": 0.75,
                "estimated_duration": 600
            }
        else:
            return {
                "command": command,
                "intent": "not sure how to interpret",
                "relevant_context": "need more information",
                "plan": [
                    {
                        "action": "ask_for_clarification",
                        "parameters": {"question": f"I'm not sure how to {command}. Can you provide more details?"},
                        "reasoning": "Request more specific instructions",
                        "expected_outcome": "Receive clarified command",
                        "contingency_plan": "Offer alternative interpretations"
                    }
                ],
                "confidence": 0.3,
                "estimated_duration": 30
            }

    def find_similar_task(self, new_command):
        """Find a similar task in history"""
        new_cmd_lower = new_command.lower()

        for task in reversed(self.memory['task_history']):
            old_cmd_lower = task['command'].lower()

            # Simple similarity check
            if any(word in old_cmd_lower for word in new_cmd_lower.split()[:3]):
                return task

        return None

    def adapt_plan(self, base_plan, new_command):
        """Adapt an existing plan for a new but similar command"""
        adapted = copy.deepcopy(base_plan)
        adapted['command'] = new_command
        adapted['intent'] = f"adapted from similar task: {base_plan['command']}"

        # Adjust specific parameters if needed
        for action in adapted['plan']:
            if 'location' in action['parameters']:
                # Could adapt location based on context
                pass

        return adapted

    def learn_from_interaction(self, command, plan, outcome):
        """Learn from the result of executing a plan"""
        learning_entry = {
            'command': command,
            'plan': plan,
            'outcome': outcome,
            'timestamp': str(datetime.now())
        }

        # Store in learning memory
        if 'learning_log' not in self.memory:
            self.memory['learning_log'] = []

        self.memory['learning_log'].append(learning_entry)

        # Keep only recent learning entries
        if len(self.memory['learning_log']) > 50:
            self.memory['learning_log'] = self.memory['learning_log'][-50:]

def run_advanced_planning_exercise():
    """Run the advanced cognitive planning exercise"""
    print("="*60)
    print("EXERCISE 2: Advanced Cognitive Planning with Memory")
    print("="*60)
    print("This exercise demonstrates:")
    print("- Memory-augmented planning")
    print("- Context-aware task adaptation")
    print("- Learning from past interactions")
    print("- Similarity-based plan reuse")
    print()

    planner = AdvancedCognitivePlanner()

    # Simulate some interactions to build memory
    test_commands = [
        "bring me water",
        "get me a drink",
        "clean the living room",
        "tidy up the space"
    ]

    for cmd in test_commands:
        print(f"Processing command: '{cmd}'")
        plan = planner.plan_with_memory(cmd)
        print(f"Generated plan with confidence: {plan['confidence']}")
        print(f"Plan has {len(plan['plan'])} actions")
        print("-" * 40)

    print("\nMemory contains:")
    print(f"- Environment map: {len(planner.memory['environment_map'])} items")
    print(f"- Known objects: {len(planner.memory['object_locations'])} items")
    print(f"- Task history: {len(planner.memory['task_history'])} tasks")
    print(f"- User preferences: {len(planner.memory['user_preferences'])} items")

if __name__ == '__main__':
    run_advanced_planning_exercise()
```

## Summary

Cognitive planning with LLMs represents a significant advancement in robotics, enabling robots to understand and execute complex natural language commands through sophisticated reasoning and planning. By leveraging the language understanding capabilities of LLMs, robots can interpret nuanced instructions, decompose complex tasks, and adapt to changing environments.

Key takeaways from this chapter:
- LLMs provide powerful natural language understanding for robotics applications
- Effective prompting strategies are crucial for reliable plan generation
- Memory and context awareness improve planning effectiveness
- Integration with ROS 2 enables execution of generated plans
- Safety considerations must be incorporated into the planning process

These capabilities form the cognitive layer of the vision-language-action system, bridging the gap between high-level human instructions and low-level robot control.