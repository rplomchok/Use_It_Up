"use client";

import { useActionState, useState } from "react";
import { generateRecipes } from "@/app/recipes";

const TOOLS = ["Stovetop", "Oven", "Microwave", "Air fryer", "Rice cooker", "Toaster", "Blender", "Slow cooker"];

// Shrink the photo in the browser before uploading: faster, and fits upload limits.
function resizeImage(file, maxSize = 1280) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(img.src);
      resolve(canvas.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = () => reject(new Error("Couldn't read that image."));
    img.src = URL.createObjectURL(file);
  });
}

export default function RecipeForm({ isPro }) {
  const [state, formAction, pending] = useActionState(generateRecipes, null);
  const [photo, setPhoto] = useState("");
  const [photoError, setPhotoError] = useState("");

  async function onPhoto(e) {
    const file = e.target.files?.[0];
    setPhotoError("");
    if (!file) return setPhoto("");
    try {
      setPhoto(await resizeImage(file));
    } catch (err) {
      setPhoto("");
      setPhotoError(err.message);
    }
  }

  return (
    <>
      <form action={formAction} className="recipe-form feature">
        <h3>What's in your fridge?</h3>

        <label className="photo-drop">
          {photo ? <img src={photo} alt="Your fridge" /> : <span>📸 Snap or upload a photo of your fridge (optional)</span>}
          <input type="file" accept="image/*" capture="environment" onChange={onPhoto} hidden />
        </label>
        {photo && <button type="button" className="link-btn" onClick={() => setPhoto("")}>Remove photo</button>}
        {photoError && <p className="auth-error">{photoError}</p>}
        <input type="hidden" name="photo" value={photo} />

        <label>
          Ingredients you have
          <textarea name="ingredients" rows={3} defaultValue={state?.inputs?.ingredients ?? ""} placeholder="e.g. eggs, rice, spinach, half an onion, cheddar, tortillas" />
        </label>
        <label>
          Anything about to go bad?
          <input name="expiring" defaultValue={state?.inputs?.expiring ?? ""} placeholder="e.g. spinach (1 day), chicken (2 days)" />
        </label>

        <div className="form-row">
          <label>
            How much time do you have to cook?
            <select name="time" defaultValue={state?.inputs?.time ?? "30"}>
              <option value="15">15 minutes or less</option>
              <option value="30">About 30 minutes</option>
              <option value="45">About 45 minutes</option>
              <option value="60">An hour or more</option>
            </select>
          </label>
          <label>
            How comfortable are you cooking?
            <select name="skill" defaultValue={state?.inputs?.skill ?? "Beginner"}>
              <option value="Beginner">Beginner: I can boil pasta and scramble eggs</option>
              <option value="Intermediate">Intermediate: I can follow most recipes</option>
              <option value="Confident">Confident: I cook often and like a challenge</option>
            </select>
          </label>
        </div>

        <fieldset>
          <legend>Kitchen tools you own</legend>
          <div className="tool-grid">
            {TOOLS.map((t) => (
              <label key={t} className="tool-check">
                <input type="checkbox" name="tools" value={t} defaultChecked={state?.inputs ? state.inputs.tools.includes(t) : t === "Stovetop" || t === "Microwave"} /> {t}
              </label>
            ))}
          </div>
        </fieldset>

        {state?.error && (
          <p className="auth-error" role="alert">
            {state.error} {state.limit && "Use the Go Pro button above."}
          </p>
        )}
        <button className="btn btn-primary" type="submit" disabled={pending}>
          {pending ? "Cooking up ideas… (up to 30 seconds)" : "Get recipes"}
        </button>
        {state?.result && (
          <button className="btn btn-outline" type="submit" name="more" value="1" disabled={pending}>
            Show me 3 different recipes
          </button>
        )}
        {!isPro && <p className="fine-print">Free plan: 3 recipe requests per week.</p>}
      </form>

      {state?.result && !pending && <Results result={state.result} />}
    </>
  );
}

function Results({ result }) {
  return (
    <section className="results">
      {result.identified_ingredients?.length > 0 && (
        <>
          <div className="mock-label">Ingredients we found</div>
          <div className="chips">
            {result.identified_ingredients.map((i) => <span key={i} className="chip">{i}</span>)}
          </div>
        </>
      )}
      <div className="mock-label">Cook tonight</div>
      {result.recipes.map((r, idx) => (
        <details key={idx} className="recipe-card" open={idx === 0}>
          <summary>
            <span className="recipe-emoji">{r.emoji}</span>
            <span>
              <strong>{r.title}</strong>
              <small>
                {r.time_minutes} min · {r.difficulty}
                {r.uses_expiring.length > 0 && ` · uses ${r.uses_expiring.join(", ")}`}
              </small>
            </span>
          </summary>
          <p className="why">{r.why}</p>
          <div className="recipe-cols">
            <div>
              <h4>Ingredients</h4>
              <ul>{r.ingredients.map((i, n) => <li key={n}>{i}</li>)}</ul>
              <h4>Tools</h4>
              <p>{r.tools.join(", ")}</p>
            </div>
            <div>
              <h4>Steps</h4>
              <ol>{r.steps.map((s, n) => <li key={n}>{s.replace(/^\s*(step\s*)?\d+[.):]\s*/i, "")}</li>)}</ol>
            </div>
          </div>
        </details>
      ))}
    </section>
  );
}
