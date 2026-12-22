import { ZoomIn } from "lucide-react"
export type Zoom = (src: string, label: string) => void
export function Shots({
  pics,
  label,
  zoom,
}: {
  pics: string[]
  label: string
  zoom: Zoom
}) {
  if (!pics.length) return null
  return (
    <div className="nio-shots">
      {pics.map((src, j) => (
        <button
          type="button"
          key={src}
          onClick={() => zoom(src, label + " · " + (j + 1))}
        >
          <img src={src} alt={label + " " + (j + 1)} loading="lazy" />
          <ZoomIn />
        </button>
      ))}
    </div>
  )
}
