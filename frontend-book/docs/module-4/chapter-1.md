---
sidebar_position: 10
title: Chapter 10 - Voice-to-Action with Whisper
description: "Learn to use OpenAI Whisper for speech recognition and convert voice commands to ROS 2 robot actions"
---

# Chapter 10: Voice-to-Action with Whisper

## Overview

Voice-to-action systems represent a crucial component of human-robot interaction, enabling natural communication between humans and robots through spoken language. This chapter introduces OpenAI Whisper, a state-of-the-art automatic speech recognition (ASR) system, and demonstrates how to integrate it with ROS 2 to enable voice-controlled robot behavior.

Whisper is particularly well-suited for robotics applications due to its multilingual capabilities, robustness to accents and background noise, and ability to transcribe speech in real-time. By combining Whisper's transcription capabilities with ROS 2's messaging system, we can create intuitive voice interfaces that allow users to control robots using natural language commands.

The chapter covers the complete pipeline from audio capture to speech recognition to ROS 2 command publishing, providing a foundation for building more sophisticated voice-controlled robotic systems.

## Concepts

### Speech Recognition Pipeline

The voice-to-action pipeline consists of several key components:

1. **Audio Capture**: Capturing audio from microphones or audio streams
2. **Preprocessing**: Filtering, noise reduction, and audio normalization
3. **Speech Recognition**: Converting audio to text using ASR models
4. **Command Parsing**: Interpreting text commands and extracting intentions
5. **ROS 2 Publishing**: Converting parsed commands to ROS 2 messages

### OpenAI Whisper Architecture

Whisper employs a Transformer-based architecture that processes audio spectrograms to generate text transcriptions. Key features include:

- **Multilingual Support**: Trained on 98 languages for global applicability
- **Robustness**: Handles various accents, background noise, and audio quality
- **Timestamping**: Provides word-level timestamps for precise command parsing
- **Large Vocabulary**: Recognizes diverse vocabulary and terminology

### Audio Processing for Robotics

Robotics applications require specialized audio processing considerations:

- **Real-time Processing**: Low-latency recognition for responsive interaction
- **Noise Filtering**: Suppressing robot motor noise and environmental sounds
- **Keyword Spotting**: Detecting wake words or activation phrases
- **Audio Quality**: Managing microphone placement and signal conditioning

### ROS 2 Integration Patterns

Integrating speech recognition with ROS 2 involves several patterns:

- **Publisher Nodes**: Converting recognized commands to ROS 2 topics
- **Service Calls**: Triggering specific behaviors through voice commands
- **Action Servers**: Initiating long-running tasks based on voice input
- **Parameter Updates**: Modifying robot behavior through voice configuration

## Examples

### Whisper Speech Recognition Node

```python
# voice_recognition_node.py
import rclpy
from rclpy.node import Node
import whisper
import sounddevice as sd
import numpy as np
import queue
import threading
from std_msgs.msg import String
from geometry_msgs.msg import Twist

class WhisperVoiceRecognitionNode(Node):
    def __init__(self):
        super().__init__('whisper_voice_recognition_node')

        # Load Whisper model
        self.model = whisper.load_model("base")  # Choose tiny, base, small, medium, large

        # Audio recording parameters
        self.sample_rate = 16000
        self.chunk_duration = 1.0  # seconds
        self.chunk_size = int(self.sample_rate * self.chunk_duration)

        # Audio buffer
        self.audio_queue = queue.Queue()

        # Publishers
        self.transcription_pub = self.create_publisher(String, 'voice_transcription', 10)
        self.command_pub = self.create_publisher(String, 'voice_command', 10)
        self.cmd_vel_pub = self.create_publisher(Twist, 'cmd_vel', 10)

        # Subscribers
        self.start_recording_sub = self.create_subscription(
            String, 'start_voice_recognition', self.start_recording_callback, 10
        )

        # Parameters
        self.declare_parameter('wake_word', 'robot')
        self.declare_parameter('recognition_timeout', 5.0)

        # Recording state
        self.recording = False
        self.recording_thread = None

        self.get_logger().info('Whisper Voice Recognition Node initialized')

    def audio_callback(self, indata, frames, time, status):
        """Callback for audio input"""
        if status:
            self.get_logger().warning(f'Audio callback status: {status}')

        # Add audio data to queue
        audio_chunk = indata[:, 0].copy()
        self.audio_queue.put(audio_chunk)

    def start_recording_callback(self, msg):
        """Start voice recording when triggered"""
        if not self.recording:
            self.start_recording()

    def start_recording(self):
        """Start audio recording in a separate thread"""
        self.recording = True
        self.recording_thread = threading.Thread(target=self.recording_worker)
        self.recording_thread.start()
        self.get_logger().info('Started voice recording')

    def stop_recording(self):
        """Stop audio recording"""
        self.recording = False
        if self.recording_thread:
            self.recording_thread.join()
        self.get_logger().info('Stopped voice recording')

    def recording_worker(self):
        """Worker thread for audio recording"""
        with sd.InputStream(
            samplerate=self.sample_rate,
            channels=1,
            dtype='float32',
            callback=self.audio_callback
        ):
            while self.recording:
                # Collect audio for recognition
                audio_data = []
                duration = 0

                while duration < self.get_parameter('recognition_timeout').value and self.recording:
                    try:
                        chunk = self.audio_queue.get(timeout=0.1)
                        audio_data.extend(chunk)
                        duration += self.chunk_duration
                    except queue.Empty:
                        continue

                if audio_data and self.recording:
                    # Convert to numpy array and normalize
                    audio_array = np.array(audio_data, dtype=np.float32)

                    # Perform speech recognition
                    result = self.model.transcribe(audio_array)
                    transcription = result['text'].strip()

                    if transcription:
                        self.process_transcription(transcription)

    def process_transcription(self, transcription):
        """Process the transcribed text and publish results"""
        self.get_logger().info(f'Recognized: {transcription}')

        # Publish transcription
        transcription_msg = String()
        transcription_msg.data = transcription
        self.transcription_pub.publish(transcription_msg)

        # Parse and execute commands
        command = self.parse_command(transcription)
        if command:
            self.get_logger().info(f'Parsed command: {command}')

            command_msg = String()
            command_msg.data = command
            self.command_pub.publish(command_msg)

            # Execute the command
            self.execute_command(command)

    def parse_command(self, transcription):
        """Parse voice command from transcription"""
        # Convert to lowercase for easier matching
        text = transcription.lower().strip()

        # Remove wake word if present
        wake_word = self.get_parameter('wake_word').value.value
        if text.startswith(wake_word.lower()):
            text = text[len(wake_word):].strip()

        # Command mappings
        command_mappings = {
            'move forward': 'move_forward',
            'go forward': 'move_forward',
            'move backward': 'move_backward',
            'go backward': 'move_backward',
            'turn left': 'turn_left',
            'turn right': 'turn_right',
            'stop': 'stop',
            'halt': 'stop',
            'come here': 'come_here',
            'follow me': 'follow_me',
            'dance': 'dance',
            'wave': 'wave',
        }

        for key_phrase, command in command_mappings.items():
            if key_phrase in text:
                return command

        return None

    def execute_command(self, command):
        """Execute the parsed command"""
        twist_msg = Twist()

        if command == 'move_forward':
            twist_msg.linear.x = 0.5  # m/s
        elif command == 'move_backward':
            twist_msg.linear.x = -0.5  # m/s
        elif command == 'turn_left':
            twist_msg.angular.z = 0.5  # rad/s
        elif command == 'turn_right':
            twist_msg.angular.z = -0.5  # rad/s
        elif command == 'stop':
            # Zero velocities - already initialized
            pass
        elif command == 'come_here':
            # For a humanoid robot, this might involve more complex motions
            # Publish to a specific action server
            self.get_logger().info('Executing come_here command')
            return
        elif command == 'follow_me':
            # Start following behavior
            self.get_logger().info('Starting follow_me behavior')
            return
        elif command == 'dance':
            # Publish dance command to behavior server
            self.get_logger().info('Executing dance routine')
            return
        elif command == 'wave':
            # Publish wave gesture command
            self.get_logger().info('Executing wave gesture')
            return
        else:
            self.get_logger().warning(f'Unknown command: {command}')
            return

        # Publish velocity command for mobile base
        self.cmd_vel_pub.publish(twist_msg)

def main(args=None):
    rclpy.init(args=args)

    node = WhisperVoiceRecognitionNode()

    try:
        rclpy.spin(node)
    except KeyboardInterrupt:
        node.get_logger().info('Interrupted, shutting down...')
    finally:
        node.stop_recording()
        node.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

### Audio Preprocessing for Robotics

```python
import numpy as np
import scipy.signal as signal
from scipy.io import wavfile

class AudioPreprocessor:
    def __init__(self, sample_rate=16000):
        self.sample_rate = sample_rate
        self.noise_floor = 0.01  # Adjustable noise threshold

        # Design filters
        self.highpass_filter = self.design_highpass_filter(100, sample_rate)
        self.lowpass_filter = self.design_lowpass_filter(4000, sample_rate)

    def design_highpass_filter(self, cutoff_freq, sample_rate, order=4):
        """Design a high-pass filter to remove low-frequency noise"""
        nyquist = sample_rate / 2
        normalized_cutoff = cutoff_freq / nyquist
        b, a = signal.butter(order, normalized_cutoff, btype='high', analog=False)
        return b, a

    def design_lowpass_filter(self, cutoff_freq, sample_rate, order=4):
        """Design a low-pass filter to remove high-frequency noise"""
        nyquist = sample_rate / 2
        normalized_cutoff = cutoff_freq / nyquist
        b, a = signal.butter(order, normalized_cutoff, btype='low', analog=False)
        return b, a

    def preprocess_audio(self, audio_data):
        """Apply preprocessing filters to audio data"""
        # Apply high-pass filter to remove low-frequency noise
        filtered_audio = signal.filtfilt(*self.highpass_filter, audio_data)

        # Apply low-pass filter to remove high-frequency noise
        filtered_audio = signal.filtfilt(*self.lowpass_filter, filtered_audio)

        # Normalize audio
        filtered_audio = self.normalize_audio(filtered_audio)

        # Apply noise gate if needed
        filtered_audio = self.apply_noise_gate(filtered_audio)

        return filtered_audio

    def normalize_audio(self, audio_data, target_amplitude=0.8):
        """Normalize audio to target amplitude"""
        max_amplitude = np.max(np.abs(audio_data))
        if max_amplitude > 0:
            gain = target_amplitude / max_amplitude
            return audio_data * gain
        return audio_data

    def apply_noise_gate(self, audio_data, threshold_db=-40):
        """Apply noise gate to suppress background noise"""
        threshold_linear = 10**(threshold_db / 20.0)

        # Calculate RMS energy for each frame
        frame_size = 1024
        frames = []

        for i in range(0, len(audio_data), frame_size):
            frame = audio_data[i:i+frame_size]
            rms_energy = np.sqrt(np.mean(frame**2))

            if rms_energy >= threshold_linear:
                frames.append(frame)
            else:
                # Apply gradual attenuation instead of complete silence
                attenuation = rms_energy / threshold_linear
                attenuated_frame = frame * attenuation
                frames.append(attenuated_frame)

        return np.concatenate(frames) if frames else audio_data

    def detect_voice_activity(self, audio_data, threshold_multiplier=1.5):
        """Detect voice activity in audio stream"""
        # Calculate energy-based VAD
        frame_size = 1024
        energies = []

        for i in range(0, len(audio_data) - frame_size, frame_size):
            frame = audio_data[i:i+frame_size]
            energy = np.sum(frame**2) / len(frame)
            energies.append(energy)

        # Calculate adaptive threshold
        mean_energy = np.mean(energies)
        threshold = mean_energy * threshold_multiplier

        # Identify voice-active segments
        active_segments = [energy > threshold for energy in energies]

        return active_segments
```

### Wake Word Detection

```python
import numpy as np
from sklearn.mixture import GaussianMixture
import librosa

class WakeWordDetector:
    def __init__(self, wake_word='robot', sample_rate=16000):
        self.wake_word = wake_word.lower()
        self.sample_rate = sample_rate
        self.template_features = None
        self.is_trained = False

        # Acoustic model parameters
        self.n_mfcc = 13
        self.n_components = 4  # Number of Gaussian components

    def extract_features(self, audio_data):
        """Extract MFCC features for wake word detection"""
        # Extract MFCC features
        mfccs = librosa.feature.mfcc(
            y=audio_data,
            sr=self.sample_rate,
            n_mfcc=self.n_mfcc
        )

        # Extract spectral features
        spectral_centroids = librosa.feature.spectral_centroid(
            y=audio_data, sr=self.sample_rate
        )[0]

        spectral_rolloff = librosa.feature.spectral_rolloff(
            y=audio_data, sr=self.sample_rate
        )[0]

        zero_crossing_rate = librosa.feature.zero_crossing_rate(audio_data)[0]

        # Combine features
        features = np.vstack([
            mfccs,
            spectral_centroids.reshape(1, -1),
            spectral_rolloff.reshape(1, -1),
            zero_crossing_rate.reshape(1, -1)
        ])

        return features.T  # Transpose to get (time, features)

    def train_template(self, audio_samples):
        """Train the wake word detection model"""
        all_features = []

        for audio in audio_samples:
            features = self.extract_features(audio)
            all_features.append(features)

        # Combine all features
        combined_features = np.vstack(all_features)

        # Train Gaussian Mixture Model
        self.model = GaussianMixture(
            n_components=self.n_components,
            covariance_type='full',
            random_state=42
        )
        self.model.fit(combined_features)
        self.is_trained = True

        self.get_logger().info(f'Trained wake word detector for "{self.wake_word}"')

    def detect_wake_word(self, audio_data, threshold=0.5):
        """Detect if the wake word is present in audio data"""
        if not self.is_trained:
            # Fallback to keyword matching if not trained
            return self.wake_word in audio_data.lower()

        features = self.extract_features(audio_data)

        # Calculate likelihood scores
        scores = self.model.score_samples(features)

        # Average score across time steps
        avg_score = np.mean(scores)

        return avg_score > threshold

    def get_logger(self):
        """Simple logger for demonstration"""
        class Logger:
            def info(self, msg):
                print(f"[INFO] {msg}")
            def warning(self, msg):
                print(f"[WARNING] {msg}")
        return Logger()
```

## Hands-on

### Exercise 1: Implement Voice Command Recognition

Create a complete voice recognition system with Whisper:

```python
#!/usr/bin/env python3
# Exercise: Voice Command Recognition with Whisper
import rclpy
from rclpy.node import Node
import whisper
import sounddevice as sd
import numpy as np
import queue
import threading
from std_msgs.msg import String, Bool
from geometry_msgs.msg import Twist

class VoiceCommandExercise(Node):
    def __init__(self):
        super().__init__('voice_command_exercise')

        # Initialize Whisper model
        self.get_logger().info('Loading Whisper model...')
        self.model = whisper.load_model("base")
        self.get_logger().info('Model loaded successfully')

        # Audio parameters
        self.sample_rate = 16000
        self.recording_duration = 3.0  # seconds to record
        self.audio_queue = queue.Queue()

        # Publishers and subscribers
        self.command_pub = self.create_publisher(String, 'robot_command', 10)
        self.status_pub = self.create_publisher(String, 'voice_status', 10)
        self.cmd_vel_pub = self.create_publisher(Twist, 'mobile_base/cmd_vel', 10)

        self.listen_sub = self.create_subscription(
            Bool, 'start_listening', self.listen_callback, 10
        )

        # State
        self.listening = False
        self.recording_thread = None

        self.get_logger().info('Voice Command Exercise Node Ready')

    def listen_callback(self, msg):
        """Start listening when triggered"""
        if msg.data:
            self.start_listening()

    def start_listening(self):
        """Start the listening process"""
        if self.listening:
            return

        self.listening = True
        self.get_logger().info('Starting to listen for voice commands...')

        # Update status
        status_msg = String()
        status_msg.data = 'listening'
        self.status_pub.publish(status_msg)

        # Record audio
        audio_data = self.record_audio()

        if len(audio_data) > 0:
            # Transcribe with Whisper
            self.get_logger().info('Transcribing speech...')
            result = self.model.transcribe(audio_data)
            transcription = result['text'].strip()

            if transcription:
                self.get_logger().info(f'Recognized: "{transcription}"')

                # Parse and execute command
                self.parse_and_execute_command(transcription)
            else:
                self.get_logger().info('No speech detected')
        else:
            self.get_logger().info('No audio recorded')

        self.listening = False
        status_msg.data = 'idle'
        self.status_pub.publish(status_msg)

    def record_audio(self):
        """Record audio from microphone"""
        audio_chunks = []

        def audio_callback(indata, frames, time, status):
            if status:
                self.get_logger().warning(f'Audio status: {status}')
            audio_chunks.append(indata[:, 0].copy())

        # Record for specified duration
        duration = int(self.recording_duration * self.sample_rate)
        recording = sd.rec(
            duration,
            samplerate=self.sample_rate,
            channels=1,
            dtype='float32'
        )

        sd.wait()  # Wait for recording to complete

        return recording.flatten()

    def parse_and_execute_command(self, transcription):
        """Parse the transcription and execute appropriate command"""
        # Convert to lowercase for matching
        text = transcription.lower()

        # Command mapping
        if 'move forward' in text or 'go forward' in text:
            self.execute_move_command(0.3, 0.0)  # Forward
            self.publish_command('move_forward')
        elif 'move backward' in text or 'go backward' in text:
            self.execute_move_command(-0.3, 0.0)  # Backward
            self.publish_command('move_backward')
        elif 'turn left' in text:
            self.execute_move_command(0.0, 0.5)  # Turn left
            self.publish_command('turn_left')
        elif 'turn right' in text:
            self.execute_move_command(0.0, -0.5)  # Turn right
            self.publish_command('turn_right')
        elif 'stop' in text or 'halt' in text:
            self.execute_stop_command()
            self.publish_command('stop')
        elif 'hello' in text or 'hi' in text:
            self.publish_command('greet')
        else:
            self.get_logger().info(f'Command not recognized: {transcription}')
            self.publish_command('unknown')

    def execute_move_command(self, linear_vel, angular_vel):
        """Execute movement command"""
        twist_msg = Twist()
        twist_msg.linear.x = linear_vel
        twist_msg.angular.z = angular_vel

        self.cmd_vel_pub.publish(twist_msg)
        self.get_logger().info(f'Moving: linear={linear_vel}, angular={angular_vel}')

    def execute_stop_command(self):
        """Stop the robot"""
        twist_msg = Twist()  # Zero velocities
        self.cmd_vel_pub.publish(twist_msg)
        self.get_logger().info('Stopping robot')

    def publish_command(self, command):
        """Publish command to robot system"""
        cmd_msg = String()
        cmd_msg.data = command
        self.command_pub.publish(cmd_msg)
        self.get_logger().info(f'Published command: {command}')

def run_voice_command_exercise():
    """Run the voice command exercise"""
    print("="*60)
    print("EXERCISE 1: Voice Command Recognition with Whisper")
    print("="*60)
    print("This exercise demonstrates:")
    print("- Recording audio from microphone")
    print("- Using Whisper for speech recognition")
    print("- Converting recognized text to robot commands")
    print("- Publishing commands to ROS 2 topics")
    print()
    print("Commands recognized:")
    print("- 'move forward' / 'go forward'")
    print("- 'move backward' / 'go backward'")
    print("- 'turn left' / 'turn right'")
    print("- 'stop' / 'halt'")
    print("- 'hello' / 'hi'")
    print()
    print("To test, run:")
    print("$ ros2 run your_package voice_command_exercise")
    print("$ ros2 topic pub /start_listening std_msgs/Bool '{data: true}'")
    print()

def main(args=None):
    rclpy.init(args=args)

    node = VoiceCommandExercise()

    try:
        print("Voice Command Exercise is running. Press Ctrl+C to stop.")
        rclpy.spin(node)
    except KeyboardInterrupt:
        node.get_logger().info('Shutting down...')
    finally:
        node.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

### Exercise 2: Advanced Voice Processing Pipeline

Implement a complete voice processing pipeline with preprocessing and wake word detection:

```python
#!/usr/bin/env python3
# Exercise: Advanced Voice Processing Pipeline
import numpy as np
import whisper
import sounddevice as sd
import queue
import threading
from scipy import signal
import librosa
from sklearn.mixture import GaussianMixture

class AdvancedVoiceProcessor:
    def __init__(self):
        # Initialize Whisper model
        self.model = whisper.load_model("base")

        # Audio parameters
        self.sample_rate = 16000
        self.frame_size = 1024
        self.buffer_size = 4  # Number of frames to buffer

        # Preprocessing filters
        self.setup_filters()

        # Wake word detector
        self.wake_word_detector = self.setup_wake_word_detection()

        # Audio buffers
        self.audio_buffer = []
        self.voice_detected = False
        self.wake_word_spotted = False

        print("Advanced Voice Processor initialized")

    def setup_filters(self):
        """Setup audio preprocessing filters"""
        # High-pass filter to remove low-frequency noise
        self.hp_b, self.hp_a = signal.butter(
            4, 100/(self.sample_rate/2), btype='high'
        )

        # Low-pass filter to remove high-frequency noise
        self.lp_b, self.lp_a = signal.butter(
            4, 4000/(self.sample_rate/2), btype='low'
        )

    def setup_wake_word_detection(self):
        """Setup wake word detection system"""
        # For this exercise, we'll use a simple keyword matching approach
        # In a real system, you'd train a proper acoustic model
        return {
            'wake_words': ['robot', 'hey robot', 'listen', 'attention'],
            'threshold': 0.7
        }

    def preprocess_audio(self, audio_data):
        """Apply preprocessing filters to audio"""
        # Apply high-pass filter
        filtered = signal.filtfilt(self.hp_b, self.hp_a, audio_data)

        # Apply low-pass filter
        filtered = signal.filtfilt(self.lp_b, self.lp_a, filtered)

        # Normalize
        if np.max(np.abs(filtered)) > 0:
            filtered = filtered / np.max(np.abs(filtered))

        return filtered

    def detect_voice_activity(self, audio_frame):
        """Detect if voice activity is present in audio frame"""
        # Calculate energy
        energy = np.mean(audio_frame**2)

        # Threshold based on typical speech energy
        voice_threshold = 0.001  # Adjustable based on environment

        return energy > voice_threshold

    def detect_wake_word_simple(self, text):
        """Simple wake word detection based on keyword matching"""
        text_lower = text.lower()

        for wake_word in self.wake_word_detector['wake_words']:
            if wake_word in text_lower:
                return True, wake_word

        return False, None

    def process_continuous_audio(self):
        """Process continuous audio stream for voice commands"""
        print("Starting continuous audio processing...")
        print("Say 'robot' followed by a command (e.g., 'robot move forward')")

        def audio_callback(indata, frames, time, status):
            if status:
                print(f"Audio status: {status}")

            # Process audio frame
            audio_frame = indata[:, 0].copy()

            # Detect voice activity
            has_voice = self.detect_voice_activity(audio_frame)

            if has_voice:
                self.audio_buffer.extend(audio_frame)

                # Process when buffer is sufficiently large
                if len(self.audio_buffer) > self.sample_rate * 2:  # 2 seconds
                    # Process accumulated audio
                    self.process_audio_buffer()
                    self.audio_buffer = []  # Reset buffer
            else:
                # Reset if no voice for a while
                if len(self.audio_buffer) > 0:
                    # Small pause, keep buffering
                    pass
                else:
                    # No voice detected, reset state
                    pass

        # Start audio stream
        with sd.InputStream(
            samplerate=self.sample_rate,
            channels=1,
            dtype='float32',
            callback=audio_callback
        ):
            print("Listening... Press Enter to stop")
            input()

    def process_audio_buffer(self):
        """Process accumulated audio buffer"""
        if len(self.audio_buffer) == 0:
            return

        # Convert to numpy array
        audio_array = np.array(self.audio_buffer, dtype=np.float32)

        # Preprocess audio
        processed_audio = self.preprocess_audio(audio_array)

        # Transcribe with Whisper
        try:
            result = self.model.transcribe(processed_audio)
            transcription = result['text'].strip()

            if transcription:
                print(f"Recognized: '{transcription}'")

                # Check for wake word
                has_wake_word, wake_word = self.detect_wake_word_simple(transcription)

                if has_wake_word:
                    print(f"Wake word '{wake_word}' detected!")

                    # Extract command (remove wake word from transcription)
                    command_text = transcription.replace(wake_word, '', 1).strip()
                    print(f"Command: '{command_text}'")

                    # Process the command
                    self.process_command(command_text)
                else:
                    print("No wake word detected")
            else:
                print("Could not recognize speech")

        except Exception as e:
            print(f"Error during transcription: {e}")

    def process_command(self, command_text):
        """Process the extracted command"""
        command_lower = command_text.lower()

        # Command mapping
        if 'move forward' in command_lower or 'go forward' in command_lower:
            print("EXECUTING: Move forward")
        elif 'move backward' in command_lower or 'go backward' in command_lower:
            print("EXECUTING: Move backward")
        elif 'turn left' in command_lower:
            print("EXECUTING: Turn left")
        elif 'turn right' in command_lower:
            print("EXECUTING: Turn right")
        elif 'stop' in command_lower or 'halt' in command_lower:
            print("EXECUTING: Stop")
        elif 'hello' in command_lower or 'hi' in command_lower:
            print("EXECUTING: Greet")
        else:
            print(f"UNKNOWN COMMAND: {command_text}")

def run_advanced_voice_processing_exercise():
    """Run the advanced voice processing exercise"""
    print("="*60)
    print("EXERCISE 2: Advanced Voice Processing Pipeline")
    print("="*60)
    print("This exercise demonstrates:")
    print("- Continuous audio stream processing")
    print("- Voice activity detection")
    print("- Wake word detection")
    print("- Audio preprocessing filters")
    print("- Command extraction and execution")
    print()
    print("Wake words recognized:")
    print("- 'robot', 'hey robot', 'listen', 'attention'")
    print()
    print("Commands (after wake word):")
    print("- 'move forward', 'move backward'")
    print("- 'turn left', 'turn right'")
    print("- 'stop', 'hello'")
    print()

    processor = AdvancedVoiceProcessor()
    processor.process_continuous_audio()

if __name__ == '__main__':
    run_advanced_voice_processing_exercise()
```

## Summary

Voice-to-action systems using OpenAI Whisper provide a natural and intuitive interface for controlling robots through spoken language. The combination of robust speech recognition, real-time processing, and seamless ROS 2 integration enables sophisticated human-robot interaction capabilities.

Key takeaways from this chapter:
- Whisper offers state-of-the-art speech recognition with multilingual support
- Proper audio preprocessing improves recognition accuracy in noisy environments
- Wake word detection enables selective activation of voice recognition systems
- The voice-to-action pipeline connects speech recognition to ROS 2 command execution
- Real-time processing requirements drive system architecture decisions

These capabilities form the foundation for more advanced vision-language-action systems that can interpret complex natural language commands and execute sophisticated robotic behaviors.