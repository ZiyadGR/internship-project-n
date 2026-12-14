/* text + logo */

export default function Footer() {
  return (
    <footer className="flex items-center justify-between gap-3 text-xs leading-relaxed text-gray-500">  
        <p>
            © 2026 Model Marketplace, Group OCP
            <br />
            Manufacturing SBU, Digital Manufacturing
        </p>
        <img
            src="/logos/ocp.svg" 
            alt="OCP"
            width={120}
            height={44}
            loading="lazy"
            className="h-12 w-auto" 
            />
    </footer>
  );
}