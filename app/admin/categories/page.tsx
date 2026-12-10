import{createCategory,deleteCategory,updateCategory,saveCategoryGroups}from"../actions";import{getCategories}from"@/lib/queries";import{getCategoryGroups}from"@/lib/category-groups";
export default async function CategoriesAdmin(){
  const [categories,groups]=await Promise.all([getCategories(true),getCategoryGroups()]);
  const categoryNames=categories.map(c=>c.name);
  return <>
    <div className="admin-actions"><div><h1>Product Categories</h1><p>Add, edit, hide, delete and sort categories. Published categories appear automatically in the product menu.</p></div></div>

    <form className="admin-form" action={saveCategoryGroups} id="category-groups-form">
      <h2 style={{marginTop:0}}>Category Groups (menu sections)</h2>
      <p style={{margin:"0 0 16px",color:"#8e8175",fontSize:14}}>Group categories into a parent menu item. Visitors hover the parent to see its children. Leave "Children" empty to remove a group.</p>
      <div id="group-rows">
        {groups.groups.map((g,index)=><div className="category-group-row" data-group-row key={index}>
          <div className="admin-form-grid">
            <label>Group Name<input name={`group_name_${index}`} defaultValue={g.name} required placeholder="e.g. Decorative LED Night Lights"/></label>
            <label>URL Slug<input name={`group_slug_${index}`} defaultValue={g.slug} placeholder="auto-created-from-name"/></label>
          </div>
          <label>Children (one category name per line)<textarea name={`group_children_${index}`} rows={5} defaultValue={g.children.join("\n")} placeholder={"Decorative LED Night Lights\nGalaxy Starry Sky Projector Lights\nOutdoor Lights\nCustom LED Lighting OEM/ODM"}/></label>
          <button type="button" className="danger" data-remove-row>Remove group</button>
        </div>)}
      </div>
      <button type="button" className="btn-secondary" id="add-group-row">Add Group</button>
      <div style={{marginTop:18}}><button className="btn-primary">Save Groups</button></div>
      <input type="hidden" name="groups" id="groups-json" value=""/>
    </form>

    <script dangerouslySetInnerHTML={{__html:`
(function(){
  var form=document.getElementById('category-groups-form');
  if(!form||form.dataset.bound)return;form.dataset.bound='1';
  var rows=document.getElementById('group-rows');
  var hidden=document.getElementById('groups-json');
  function indexRows(){Array.prototype.forEach.call(rows.querySelectorAll('[data-group-row]'),function(r,i){
    var name=r.querySelector('[name^=group_name_]');if(name)name.name='group_name_'+i;
    var slug=r.querySelector('[name^=group_slug_]');if(slug)slug.name='group_slug_'+i;
    var ch=r.querySelector('[name^=group_children_]');if(ch)ch.name='group_children_'+i;
  });}
  function serialize(){
    var out=[];Array.prototype.forEach.call(rows.querySelectorAll('[data-group-row]'),function(r){
      var name=r.querySelector('[name^=group_name_]');var slug=r.querySelector('[name^=group_slug_]');var ch=r.querySelector('[name^=group_children_]');
      out.push({name:name?name.value:'',slug:slug?slug.value:'',children:ch?ch.value.split('\\n').map(function(x){return x.trim()}).filter(Boolean):[]});
    });hidden.value=JSON.stringify(out);
  }
  form.addEventListener('submit',serialize);
  var add=document.getElementById('add-group-row');
  if(add)add.addEventListener('click',function(){
    var div=document.createElement('div');div.className='category-group-row';div.setAttribute('data-group-row','');
    div.innerHTML='<div class="admin-form-grid"><label>Group Name<input name="group_name_new" placeholder="Group name" required/></label><label>URL Slug<input name="group_slug_new" placeholder="auto-created-from-name"/></label></div><label>Children (one category name per line)<textarea name="group_children_new" rows="5" placeholder="Category name"></textarea></label><button type="button" class="danger" data-remove-row>Remove group</button>';
    rows.appendChild(div);indexRows();
  });
  rows.addEventListener('click',function(e){var t=e.target;if(t&&t.hasAttribute&&t.hasAttribute('data-remove-row')){var row=t.closest('[data-group-row]');if(row){row.remove();indexRows();}}});
})();
`}}/>

    <form className="admin-form" action={createCategory} style={{marginTop:38}}><h2 style={{marginTop:0}}>Add Category</h2><div className="admin-form-grid"><label>Category Name *<input name="name" required placeholder="e.g. Solar Lighting"/></label><label>URL Slug<input name="slug" placeholder="auto-created-from-name"/></label><label>Sort Order<input name="sort_order" type="number" defaultValue="0"/></label><label className="check"><input name="published" type="checkbox" defaultChecked/> Published</label></div><label>Description<textarea name="description" placeholder="Short category description for buyers and SEO"/></label><button className="btn-primary">Add Category</button></form>

    <h2 style={{marginTop:38}}>Current Categories</h2>
    <div className="admin-category-list">{categories.map(c=><details className="admin-form compact" key={c.id}><summary><strong>{c.name}</strong><span>{c.slug} · Order {c.sort_order} · {c.published?"Published":"Hidden"}</span></summary><form action={updateCategory.bind(null,c.id)}><div className="admin-form-grid"><label>Name<input name="name" defaultValue={c.name} required/></label><label>Slug<input name="slug" defaultValue={c.slug}/></label><label>Sort Order<input name="sort_order" type="number" defaultValue={c.sort_order}/></label><label className="check"><input name="published" type="checkbox" defaultChecked={c.published}/> Published</label></div><label>Description<textarea name="description" defaultValue={c.description}/></label><div className="admin-row-actions"><button className="btn-primary">Save Category</button>{!c.id.startsWith("default-")&&<button formAction={deleteCategory.bind(null,c.id)} className="danger">Delete</button>}</div></form></details>)}</div>
  </>
}
