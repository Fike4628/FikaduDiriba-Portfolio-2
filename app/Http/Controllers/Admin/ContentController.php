<?php

namespace App\Http\Controllers\Admin;

use App\Enums\ContentType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ContentRequest;
use App\Support\Media;
use Illuminate\Contracts\View\View;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Str;

class ContentController extends Controller
{
    public function index(ContentType $type): View
    {
        return view('admin.content.index', [
            'type' => $type,
            'records' => $type->model()::query()->sorted()->get(),
        ]);
    }

    public function create(ContentType $type): View
    {
        $model = $type->model();

        return view('admin.content.form', [
            'type' => $type,
            'record' => new $model(['sort_order' => (int) $model::query()->max('sort_order') + 1]),
        ]);
    }

    public function store(ContentRequest $request, ContentType $type): RedirectResponse
    {
        $type->model()::query()->create($this->attributes($request));

        return $this->backToList($type, 'created');
    }

    public function edit(ContentType $type, int $id): View
    {
        return view('admin.content.form', [
            'type' => $type,
            'record' => $this->find($type, $id),
        ]);
    }

    public function update(ContentRequest $request, ContentType $type, int $id): RedirectResponse
    {
        $record = $this->find($type, $id);
        $attributes = $this->attributes($request);
        $replacedImage = isset($attributes['image']) ? $record->image : null;

        $record->update($attributes);
        Media::delete($replacedImage);

        return $this->backToList($type, 'updated');
    }

    public function destroy(ContentType $type, int $id): RedirectResponse
    {
        $record = $this->find($type, $id);
        $record->delete();

        if ($type === ContentType::Projects) {
            Media::delete($record->image);
        }

        return $this->backToList($type, 'deleted');
    }

    /**
     * An empty file input means "keep the current image", so it is dropped.
     *
     * @return array<string, mixed>
     */
    private function attributes(ContentRequest $request): array
    {
        $attributes = $request->safe()->except('image');

        if ($request->contentType() === ContentType::Projects && $request->hasFile('image')) {
            $attributes['image'] = Media::store($request->file('image'), 'projects');
        }

        return $attributes;
    }

    private function find(ContentType $type, int $id): Model
    {
        return $type->model()::query()->findOrFail($id);
    }

    private function backToList(ContentType $type, string $action): RedirectResponse
    {
        return redirect()
            ->route('admin.content.index', $type)
            ->with('status', Str::ucfirst($type->singular())." {$action}.");
    }
}
