// See more shows the whole list; See less folds it back. The list says how many stay in view with data-shown
document.querySelectorAll('.more').forEach(function (more) {
  var list = document.getElementById(more.getAttribute('aria-controls'));
  more.addEventListener('click', function () {
    var folded = list.classList.toggle('folded');
    [].slice.call(list.children, Number(list.dataset.shown)).forEach(function (li) { li.inert = folded; });
    more.textContent = folded ? 'See more' : 'See less';
    more.setAttribute('aria-expanded', String(!folded));
    if (folded) more.scrollIntoView({ block: 'nearest' });
  });
});
