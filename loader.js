
window.addEventListener('load', () => {
    const loader = document.getElementById('loader');
    const page = document.getElementById('page');
    
    setTimeout(() => {
        loader.style.opacity = '0';
        setTimeout(() => {
            loader.style.display = 'none';
            page.classList.remove('invisible');
        }, 400);
    }, 1500);  
});