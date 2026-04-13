
import os

class RVCWrapper:
    def __init__(self, models_dir="rvc_models"):
        self.models_dir = models_dir
        try:
            from rvc_python.infer import RVCInference
            self.inference = RVCInference(device="cuda" if os.environ.get("CUDA_VISIBLE_DEVICES") else "cpu")
            self.available = True
        except ImportError:
            self.inference = None
            self.available = False
            print("RVCInference not available.")

    def get_models(self):
        """List available .pth models in the models directory."""
        if not os.path.exists(self.models_dir):
            return []
        return [f for f in os.listdir(self.models_dir) if f.endswith(".pth")]

    def infer(self, model_name, audio_path, output_path, f0_up_key=0):
        """
        Perform voice conversion.
        :param model_name: Name of the .pth model file.
        :param audio_path: Path to input audio.
        :param output_path: Path to save output audio.
        :param f0_up_key: Pitch shift (semitones).
        """
        model_path = os.path.join(self.models_dir, model_name)
        if not os.path.exists(model_path):
            raise FileNotFoundError(f"Model {model_name} not found.")

        # Assume index file has same name but .index extension, or None
        index_path = model_path.replace(".pth", ".index")
        if not os.path.exists(index_path):
            index_path = None
        
        # rvc-python inference call
        # Note: API might vary slightly depending on version, adapting to standard usage
        self.inference.load_model(model_path)
        self.inference.infer_file(
            input_path=audio_path,
            output_path=output_path,
            f0_up_key=f0_up_key,
            index_path=index_path if index_path else "",
            f0_method="rmvpe" # Defaulting to rmvpe as it's usually best
        )
        return output_path
